//======================================================================
// apps/api/src/system/billing/payment-confirmation/payment-confirmation.service.ts
//======================================================================

import {
  BadRequestException,
  Inject,
  Injectable,
} from "@nestjs/common";

import {
  Pool,
  PoolClient,
} from "pg";

export type PaymentConfirmationInput = {
  method: "VA" | "QRIS";
  bankCode?: string;
  bankAccountId?: string;
  invoiceId?: string;
};


@Injectable()
export class PaymentConfirmationService {

  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}


  // ============================================================
  // CONFIRM PAYMENT
  // ============================================================

  async confirmPayment(
    userId: string,
    input: PaymentConfirmationInput,
  ) {

    if (!userId) {
      throw new BadRequestException(
        "User ID tidak valid",
      );
    }

    const client =
      await this.pool.connect();

    try {

      await client.query(
        "BEGIN",
      );

      await this.setSearchPath(
        client,
      );


      // ========================================================
      // 1. LOCK USER
      // ========================================================

      const userRes =
        await client.query(
          `
          SELECT
            id,
            has_paid,
            status_setup,
            company_id
          FROM core.users
          WHERE id = $1::uuid
          FOR UPDATE
          `,
          [userId],
        );

      const user =
        userRes.rows[0];

      if (!user) {
        throw new BadRequestException(
          "User tidak ditemukan",
        );
      }

      // ========================================================
      // Tenant applications create an invoice before they enter the approval
      // queue. Detect that flow first; company setup continues to use drafts.
      const tenantRequestRes = await client.query(
        `SELECT id, status, payment_deadline_at FROM core.tenant_onboarding_requests
         WHERE user_id=$1::uuid AND status='WAITING_PAYMENT'
         ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,
        [userId],
      );
      const tenantRequest = tenantRequestRes.rows[0] ?? null;
      const pendingInvoiceRes = await client.query(
        `SELECT id, source_type FROM system.system_invoices
         WHERE user_id=$1::uuid AND status='unpaid'
           AND ($2::uuid IS NULL OR id=$2::uuid)
         ORDER BY created_at DESC LIMIT 1`,
        [userId, input.invoiceId ?? null],
      );
      const selectedInvoiceCandidate = pendingInvoiceRes.rows[0] ?? null;
      if (input.invoiceId && !selectedInvoiceCandidate) {
        throw new BadRequestException("Invoice yang dipilih tidak ditemukan, sudah dibayar, atau bukan milik akun ini.");
      }
      const selectedInvoiceSource = String(selectedInvoiceCandidate?.source_type ?? "").toUpperCase();
      const renewalInvoiceCandidate = selectedInvoiceSource.endsWith("_RENEWAL")
        ? selectedInvoiceCandidate
        : null;
      const isTenantOnboarding = selectedInvoiceSource === "TENANT_ONBOARDING"
        || (!selectedInvoiceSource && Boolean(tenantRequest));
      if (isTenantOnboarding && tenantRequest?.payment_deadline_at && new Date(tenantRequest.payment_deadline_at).getTime() <= Date.now()) {
        throw new BadRequestException("Batas waktu pembayaran onboarding Tenant telah berakhir. Mulai kembali pengajuan toko untuk membuat invoice baru.");
      }

      // 2. SETUP DRAFT (company flow) or active system company (tenant flow)
      // ========================================================

      let draft: any = null;
      let systemCompanyId: string | null = null;
      if (renewalInvoiceCandidate) {
        const systemCompanyRes = await client.query(
          `SELECT id FROM system.system_company WHERE is_active=TRUE
           ORDER BY created_at ASC LIMIT 1`,
        );
        systemCompanyId = systemCompanyRes.rows[0]?.id ?? null;
      } else if (isTenantOnboarding) {
        if (!tenantRequest) throw new BadRequestException("Pengajuan onboarding Tenant tidak ditemukan.");
        const systemCompanyRes = await client.query(
          `SELECT id FROM system.system_company WHERE is_active=TRUE
           ORDER BY created_at ASC LIMIT 1`,
        );
        systemCompanyId = systemCompanyRes.rows[0]?.id ?? null;
      } else {
        const draftRes = await client.query(
          `SELECT id, user_id, company_id, status, payment_deadline_at, company_data, unit_usaha_data, pricing_data
           FROM companies.setup_drafts WHERE user_id=$1::uuid
           ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,
          [userId],
        );
        draft = draftRes.rows[0] ?? null;
        if (!draft) throw new BadRequestException("Setup draft tidak ditemukan");
        if (!draft.company_id) throw new BadRequestException("System Company pada setup draft tidak ditemukan");
        const deadline = await client.query(
          `SELECT $1::timestamptz > NOW() AS is_open`,
          [draft.payment_deadline_at],
        );
        if (!deadline.rows[0]?.is_open) {
          throw new BadRequestException("Batas waktu pembayaran onboarding telah berakhir.");
        }
        systemCompanyId = draft.company_id;
      }


      // ========================================================
      // 3. VALIDASI SYSTEM COMPANY
      // ========================================================

      const systemCompanyRes =
        await client.query(
          `
          SELECT
            id
          FROM system.system_company
          WHERE id = $1::uuid
            AND is_active = TRUE
          LIMIT 1
          `,
          [systemCompanyId],
        );

      const systemCompany =
        systemCompanyRes.rows[0];

      if (!systemCompany) {
        throw new BadRequestException(
          "System Company aktif tidak ditemukan",
        );
      }

      systemCompanyId = systemCompany.id;


      // ========================================================
      // 4. INVOICE
      // ========================================================

      const invoiceRes =
        await client.query(
          `
          SELECT
            id,
            invoice_no,
            amount,
            status,
            company_id,
            paid_at,
            source_type,
            subscription_entity_type,
            subscription_entity_id,
            subscription_period_end,
            payment_deadline_at
          FROM system.system_invoices
          WHERE user_id = $1::uuid
            AND status = 'unpaid'
            AND id = $2::uuid
          ORDER BY created_at DESC
          LIMIT 1
          FOR UPDATE
          `,
          [userId, selectedInvoiceCandidate?.id ?? "00000000-0000-0000-0000-000000000000"],
        );

      const invoice =
        invoiceRes.rows[0];

      if (!invoice) {
        throw new BadRequestException(
          "Invoice pembayaran tidak ditemukan",
        );
      }
      const invoiceSource = String(invoice.source_type ?? "").toUpperCase();
      const isRenewal = invoiceSource.endsWith("_RENEWAL");
      if (isRenewal) {
        if (!invoice.subscription_entity_type || !invoice.subscription_entity_id || !invoice.subscription_period_end) {
          throw new BadRequestException("Data periode invoice perpanjangan tidak lengkap.");
        }
      } else if (user.company_id) {
        throw new BadRequestException("Pengajuan onboarding ini tidak lagi dapat dibayar.");
      }


      // ========================================================
      // 5. VALIDASI NOMINAL
      // ========================================================

      const amount =
        Number(
          invoice.amount,
        );

      if (
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        throw new BadRequestException(
          "Nominal invoice tidak valid",
        );
      }


      // ========================================================
      // 6. CASH ACCOUNT BANK SYSTEM
      //
      // HANYA:
      // - BANK
      // - ACTIVE
      // - milik System Company aktif
      //
      // Tidak menggunakan is_public.
      // ========================================================

      const cashAccountRes = input.method === "VA"
        ? await client.query(
            `SELECT ca.id, ca.company_id, ca.account_type, ca.account_name, ca.account_code
             FROM finance.cash_accounts ca
             JOIN system.system_company sc ON sc.id = ca.company_id
             WHERE ca.account_type = 'BANK' AND ca.is_active = TRUE
               AND ca.company_id = $1::uuid AND sc.is_active = TRUE
               AND ($2::uuid IS NULL OR ca.id = $2::uuid)
               AND ($3::text IS NULL OR UPPER(COALESCE(ca.account_code, '')) = UPPER($3::text))
             ORDER BY ca.created_at ASC LIMIT 2 FOR UPDATE`,
            [systemCompanyId, input.bankAccountId ?? null, input.bankAccountId ? null : input.bankCode ?? null],
          )
        : await client.query(
            `SELECT ca.id, ca.company_id, ca.account_type, ca.account_name, ca.account_code
             FROM finance.cash_accounts ca
             JOIN system.system_company sc ON sc.id = ca.company_id
             JOIN finance.cash_account_payment_channels channel
               ON channel.cash_account_id = ca.id
              AND UPPER(channel.payment_channel) = 'QRIS'
              AND (channel.company_id = ca.company_id OR channel.company_id IS NULL)
              AND channel.tenant_id IS NULL
             WHERE ca.account_type = 'BANK' AND ca.is_active = TRUE
               AND ca.company_id = $1::uuid AND sc.is_active = TRUE
             ORDER BY ca.created_at ASC LIMIT 2 FOR UPDATE OF ca`,
            [systemCompanyId],
          );

      const cashAccount =
        cashAccountRes.rows[0];

      if (!cashAccount) {
        throw new BadRequestException(
          input.method === "VA"
            ? "Rekening bank yang dipilih tidak aktif atau tidak tersedia. Pilih rekening lain."
            : "Rekening penerima QRIS belum dikonfigurasi pada akun kas/bank System.",
        );
      }
      if (input.method === "QRIS" && cashAccountRes.rows.length > 1) {
        throw new BadRequestException("Lebih dari satu rekening System menerima QRIS. Atur satu rekening penerima QRIS agar pencatatan tidak salah.");
      }
      if (input.method === "VA" && cashAccountRes.rows.length > 1) {
        throw new BadRequestException("Kode bank cocok dengan beberapa rekening System. Pilih ulang rekening tujuan agar pembayaran tercatat tepat.");
      }


      // ========================================================
      // 7. FINANCE TRANSACTION
      // ========================================================

      const financeTransactionRes =
        await client.query(
          `
          SELECT
            id,
            company_id,
            transaction_type,
            status,
            amount
          FROM finance.transactions
          WHERE source_type = 'SYSTEM_INVOICE'
            AND source_id = $1::uuid
          ORDER BY created_at DESC
          LIMIT 1
          FOR UPDATE
          `,
          [invoice.id],
        );

      let financeTransaction =
        financeTransactionRes.rows[0];


      // ========================================================
      // 8. BUAT FINANCE TRANSACTION
      // ========================================================

      if (!financeTransaction) {

        const insertFinanceTransactionRes =
          await client.query(
            `
            INSERT INTO finance.transactions
            (
              company_id,
              transaction_type,
              status,
              amount,
              payment_method,
              reference_no,
              source_type,
              source_id,
              description,
              paid_at,
              created_at,
              updated_at
            )
            VALUES
            (
              $1::uuid,
              'SYSTEM_PAYMENT',
              'paid',
              $2,
              $3,
              $4,
              'SYSTEM_INVOICE',
              $5::uuid,
              $6,
              NOW(),
              NOW(),
              NOW()
            )
            RETURNING
              id,
              company_id,
              transaction_type,
              status,
              amount
            `,
            [
              systemCompanyId,
              amount,
              input.method,
              invoice.invoice_no,
              invoice.id,
              `Pembayaran invoice ${invoice.invoice_no}`,
            ],
          );

        financeTransaction =
          insertFinanceTransactionRes.rows[0];
      }


      const financeTransactionId =
        financeTransaction.id;

      // This path also repairs a pending legacy confirmation that already
      // created a transaction with a different method before the invoice was
      // finalized.
      await client.query(
        `UPDATE finance.transactions
         SET payment_method = $2, updated_at = NOW()
         WHERE id = $1::uuid AND source_type = 'SYSTEM_INVOICE' AND source_id = $3::uuid`,
        [financeTransactionId, input.method, invoice.id],
      );


      // ========================================================
      // 9. INVOICE -> PAID
      // ========================================================

      if (
        invoice.status !== "paid"
      ) {

        await client.query(
          `
          UPDATE system.system_invoices
          SET
            status = 'paid',
            paid_at = NOW(),
            payment_method = $2,
            payment_account_id = $3::uuid
          WHERE id = $1::uuid
          `,
          [invoice.id, input.method, cashAccount.id],
        );
      }

      if (isTenantOnboarding && tenantRequest) {
        await client.query(
          `UPDATE system.onboarding_invoice_snapshots
           SET paid_at=COALESCE(paid_at, NOW())
           WHERE invoice_id=$1::uuid AND source_type='TENANT_ONBOARDING'`,
          [invoice.id],
        );
        await client.query(
          `INSERT INTO system.tax_obligations (
             system_company_id, invoice_id, invoice_no, user_id, payer_name, payer_email,
             source_type, tax_type_id, tax_code, tax_name, tax_rate, period_start,
             tax_base, amount
           )
           SELECT
             s.system_company_id,
             s.invoice_id,
             s.invoice_no,
             $2::uuid,
             COALESCE(NULLIF(BTRIM(s.tenant_data->>'store_name'), ''), s.payer_name),
             s.payer_email,
             'TENANT_ONBOARDING',
             CASE WHEN COALESCE(tax.item->>'id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
               THEN (tax.item->>'id')::uuid ELSE NULL END,
             COALESCE(NULLIF(tax.item->>'code', ''), 'PPN'),
             COALESCE(NULLIF(tax.item->>'name', ''), 'PPN'),
             CASE WHEN COALESCE(tax.item->>'rate', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$' THEN (tax.item->>'rate')::numeric ELSE 0 END,
             date_trunc('month', NOW())::date,
             CASE
               WHEN COALESCE(tax.item->>'tax_base', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$' THEN (tax.item->>'tax_base')::numeric
               WHEN COALESCE(tax.item->>'rate', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$'
                 AND (tax.item->>'rate')::numeric > 0
                 AND COALESCE(tax.item->>'amount', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$'
                 THEN ((tax.item->>'amount')::numeric * 100 / (tax.item->>'rate')::numeric)
               ELSE 0
             END,
             (tax.item->>'amount')::numeric
           FROM system.onboarding_invoice_snapshots s
           CROSS JOIN LATERAL jsonb_array_elements(
             CASE WHEN jsonb_typeof(s.pricing_data->'taxes')='array' THEN s.pricing_data->'taxes' ELSE '[]'::jsonb END
           ) AS tax(item)
           WHERE s.invoice_id=$1::uuid
             AND s.source_type='TENANT_ONBOARDING'
             AND COALESCE(NULLIF(UPPER(tax.item->>'category'), ''), 'PPN')='PPN'
             AND COALESCE(tax.item->>'amount', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$'
             AND (tax.item->>'amount')::numeric > 0
           ON CONFLICT (invoice_id, tax_code) DO NOTHING`,
          [invoice.id, userId],
        );
      }

      if (!isTenantOnboarding && draft) {
        const companyData = draft.company_data ?? {};
        const pricingData = draft.pricing_data ?? {};
        const subtotal = Number(pricingData.subtotal ?? 0);
        const taxAmount = Number(pricingData.tax_amount ?? 0);
        await client.query(
          `INSERT INTO system.onboarding_invoice_snapshots (
             invoice_id, system_company_id, invoice_no, payer_name, payer_email,
             company_data, unit_usaha_data, pricing_data, issuer_data,
             subtotal, tax_amount, total, paid_at
           )
           SELECT
             $1::uuid, sc.id, $2,
             COALESCE(NULLIF(BTRIM(($3::jsonb)->>'nama_perusahaan'), ''), NULLIF(BTRIM(($3::jsonb)->>'company_name'), ''), u.nama),
             u.email,
             $3::jsonb, $4::jsonb, $5::jsonb,
             jsonb_build_object(
               'name', sc.name, 'code', sc.code, 'address', sc.alamat,
               'phone', sc.telepon, 'email', sc.email, 'website', sc.website,
               'provinsi_name', prov.name, 'kabupaten_name', kab.name
             ),
             $6::numeric, $7::numeric, $8::numeric, NOW()
           FROM system.system_company sc
           JOIN core.users u ON u.id = $9::uuid
           LEFT JOIN wilayah.provinsi prov ON prov.id = sc.provinsi_id
           LEFT JOIN wilayah.kabupaten kab ON kab.id = sc.kabupaten_id
           WHERE sc.id = $10::uuid
           ON CONFLICT (invoice_id) DO NOTHING`,
          [invoice.id, invoice.invoice_no, JSON.stringify(companyData), JSON.stringify(draft.unit_usaha_data ?? {}), JSON.stringify(pricingData), Number.isFinite(subtotal) ? subtotal : 0, Number.isFinite(taxAmount) ? taxAmount : 0, amount, userId, systemCompanyId],
        );
      }

      // Persist the tax snapshot before the onboarding draft is finalized or
      // removed. The tax ledger must not depend on the lifetime of the draft.
      if (!isTenantOnboarding && draft?.pricing_data) {
        await client.query(
          `INSERT INTO system.tax_obligations (
             system_company_id, invoice_id, invoice_no, user_id, payer_name, payer_email,
             source_type, tax_type_id, tax_code, tax_name, tax_rate, period_start,
             tax_base, amount
           )
           SELECT
             $1::uuid,
             $2::uuid,
             $3,
             $4::uuid,
             COALESCE(
               NULLIF(BTRIM($5::jsonb->>'nama_perusahaan'), ''),
               NULLIF(BTRIM($5::jsonb->>'company_name'), ''),
               u.nama
             ),
             u.email,
             'COMPANY_ONBOARDING',
             CASE WHEN COALESCE(tax.item->>'id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
               THEN (tax.item->>'id')::uuid ELSE NULL END,
             COALESCE(NULLIF(tax.item->>'code', ''), 'PPN'),
             COALESCE(NULLIF(tax.item->>'name', ''), 'PPN'),
             CASE WHEN COALESCE(tax.item->>'rate', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$' THEN (tax.item->>'rate')::numeric ELSE 0 END,
             date_trunc('month', NOW())::date,
             CASE
               WHEN COALESCE(tax.item->>'tax_base', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$' THEN (tax.item->>'tax_base')::numeric
               WHEN COALESCE(tax.item->>'rate', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$'
                 AND (tax.item->>'rate')::numeric > 0
                 AND COALESCE(tax.item->>'amount', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$'
                 THEN ((tax.item->>'amount')::numeric * 100 / (tax.item->>'rate')::numeric)
               ELSE 0
             END,
             (tax.item->>'amount')::numeric
           FROM core.users u
           CROSS JOIN LATERAL jsonb_array_elements(
             CASE WHEN jsonb_typeof(($6::jsonb)->'taxes') = 'array' THEN ($6::jsonb)->'taxes' ELSE '[]'::jsonb END
           ) AS tax(item)
           WHERE u.id = $4::uuid
             AND COALESCE(NULLIF(UPPER(tax.item->>'category'), ''), 'PPN') = 'PPN'
             AND COALESCE(tax.item->>'amount', '') ~ '^([0-9]+([.][0-9]+)?|[.][0-9]+)$'
             AND (tax.item->>'amount')::numeric > 0
           ON CONFLICT (invoice_id, tax_code) DO NOTHING`,
          [systemCompanyId, invoice.id, invoice.invoice_no, userId, JSON.stringify(draft.company_data ?? {}), JSON.stringify(draft.pricing_data)],
        );
      }


      // ========================================================
      // 10. CASH LEDGER
      // ========================================================

      const existingLedgerRes =
        await client.query(
          `
          SELECT
            id,
            account_id,
            amount_in,
            amount_out
          FROM finance.cash_ledger
          WHERE transaction_id = $1::uuid
          LIMIT 1
          FOR UPDATE
          `,
          [financeTransactionId],
        );

      let ledgerId =
        existingLedgerRes
          .rows[0]
          ?.id ||
        null;

      const existingLedger = existingLedgerRes.rows[0] ?? null;
      if (existingLedger && String(existingLedger.account_id) !== String(cashAccount.id)) {
        const balanceMovement = Number(existingLedger.amount_in ?? 0) - Number(existingLedger.amount_out ?? 0);
        if (balanceMovement !== 0) {
          await client.query(
            `UPDATE finance.cash_balance
             SET balance = balance - $3::numeric, updated_at = NOW()
             WHERE company_id = $1::uuid AND account_id = $2::uuid`,
            [systemCompanyId, existingLedger.account_id, balanceMovement],
          );
          await client.query(
            `INSERT INTO finance.cash_balance (account_id, balance, company_id, tenant_id, updated_at)
             VALUES ($1::uuid, $2::numeric, $3::uuid, NULL, NOW())
             ON CONFLICT (company_id, account_id) WHERE company_id IS NOT NULL
             DO UPDATE SET balance = finance.cash_balance.balance + EXCLUDED.balance,
                           updated_at = NOW()`,
            [cashAccount.id, balanceMovement, systemCompanyId],
          );
        }
        await client.query(
          `UPDATE finance.cash_ledger SET account_id = $2::uuid, updated_at = NOW() WHERE id = $1::uuid`,
          [existingLedger.id, cashAccount.id],
        );
      }


      if (!ledgerId) {

        const ledgerRes =
          await client.query(
            `
            INSERT INTO finance.cash_ledger
            (
              account_id,
              source_type,
              source_reference,
              source_owner_id,
              transaction_id,
              amount_in,
              amount_out,
              description,
              company_id,
              dc_flag,
              currency_code,
              posting_date,
              created_at,
              updated_at
            )
            VALUES
            (
              $1::uuid,
              'SYSTEM_PAYMENT',
              $2,
              $3::uuid,
              $4::uuid,
              $5,
              0,
              $6,
              $7::uuid,
              'D',
              'IDR',
              CURRENT_DATE,
              NOW(),
              NOW()
            )
            RETURNING id
            `,
            [
              cashAccount.id,
              invoice.invoice_no,
              userId,
              financeTransactionId,
              amount,
              `Pembayaran invoice ${invoice.invoice_no}`,
              systemCompanyId,
            ],
          );

        ledgerId =
          ledgerRes.rows[0].id;
      }


      // ========================================================
      // 11. CASH BALANCE
      //
      // Tidak menggunakan ON CONFLICT karena index DB
      // adalah partial unique index:
      //
      // uniq_cash_balance_company_account
      // (company_id, account_id)
      // WHERE company_id IS NOT NULL
      //
      // ========================================================

      if (
        existingLedgerRes.rowCount === 0
      ) {

        const existingBalanceRes =
          await client.query(
            `
            SELECT
              id,
              balance
            FROM finance.cash_balance
            WHERE company_id = $1::uuid
              AND account_id = $2::uuid
            LIMIT 1
            FOR UPDATE
            `,
            [
              systemCompanyId,
              cashAccount.id,
            ],
          );

        const existingBalance =
          existingBalanceRes.rows[0];

        if (existingBalance) {

          await client.query(
            `
            UPDATE finance.cash_balance
            SET
              balance =
                balance + $1,
              updated_at = NOW()
            WHERE id = $2::uuid
            `,
            [
              amount,
              existingBalance.id,
            ],
          );

        } else {

          await client.query(
            `
            INSERT INTO finance.cash_balance
            (
              account_id,
              balance,
              company_id,
              tenant_id,
              updated_at
            )
            VALUES
            (
              $1::uuid,
              $2,
              $3::uuid,
              NULL,
              NOW()
            )
            `,
            [
              cashAccount.id,
              amount,
              systemCompanyId,
            ],
          );
        }
      }


      // Renewal invoices are allowed to be settled after the grace period.
      // The subscription may already be inactive by then; successful payment
      // restores it and advances its due date from the period in the invoice.
      if (isRenewal) {
        const entityType = String(invoice.subscription_entity_type).toUpperCase();
        const entityId = String(invoice.subscription_entity_id);
        const nextDueAt = invoice.subscription_period_end;
        let renewed;
        if (entityType === "COMPANY") {
          renewed = await client.query(
            `UPDATE companies.company SET is_active=TRUE, deactivated_at=NULL,
               payment_due_at=$2::timestamptz, updated_at=NOW()
             WHERE id=$1::uuid RETURNING id`, [entityId, nextDueAt],
          );
        } else if (entityType === "UNIT") {
          renewed = await client.query(
            `UPDATE companies.company_units cu SET is_active=TRUE, deactivated_at=NULL,
               company_deactivated_at=NULL, payment_due_at=$2::timestamptz, updated_at=NOW()
             FROM companies.company c WHERE cu.unit_uuid=$1::uuid AND c.id=cu.company_id AND c.is_active=TRUE
             RETURNING cu.unit_uuid`, [entityId, nextDueAt],
          );
        } else if (entityType === "TENANT") {
          renewed = await client.query(
            `UPDATE core.tenants SET is_active=TRUE, deactivated_at=NULL,
               payment_due_at=$2::timestamptz, updated_at=NOW()
             WHERE id=$1::uuid RETURNING id`, [entityId, nextDueAt],
          );
        } else if (entityType === "ADDON") {
          renewed = await client.query(
            `UPDATE companies.company_addon_modules cam SET is_active=TRUE, deactivated_at=NULL,
               payment_due_at=$2::timestamptz, updated_at=NOW()
             FROM companies.company c WHERE cam.id=$1::uuid AND c.id=cam.company_id AND c.is_active=TRUE
             RETURNING cam.id`, [entityId, nextDueAt],
          );
        } else {
          throw new BadRequestException("Jenis langganan pada invoice tidak dikenali.");
        }
        if (!renewed?.rowCount) {
          throw new BadRequestException("Langganan tidak ditemukan atau Company induknya tidak aktif. Invoice tidak dapat diterapkan.");
        }
        await client.query("COMMIT");
        return {
          success: true,
          invoice_id: invoice.id,
          transaction_id: financeTransactionId,
          ledger_id: ledgerId,
          status_setup: "renewed",
          message: "Pembayaran perpanjangan berhasil dan masa langganan telah diperbarui.",
        };
      }


      // ========================================================
      if (isTenantOnboarding && tenantRequest) {
        await client.query(
          `UPDATE core.tenant_onboarding_requests
           SET status='PENDING', payment_deadline_at=NULL,
               submitted_at=NOW(), updated_at=NOW()
           WHERE id=$1::uuid`,
          [tenantRequest.id],
        );
        await client.query(
          `UPDATE core.users SET has_paid=TRUE, status_setup='waiting_approval',
             is_approved=FALSE, updated_at=NOW() WHERE id=$1::uuid`,
          [userId],
        );
        await client.query("COMMIT");
        return {
          success: true,
          tenant_application_id: tenantRequest.id,
          transaction_id: financeTransactionId,
          ledger_id: ledgerId,
          status_setup: "waiting_approval",
          message: "Pembayaran berhasil. Pengajuan toko diteruskan untuk ditinjau.",
        };
      }

      // 12. DRAFT -> WAITING APPROVAL
      // ========================================================

      await client.query(
        `
        UPDATE companies.setup_drafts
        SET
          status = 'waiting_approval',
          updated_at = NOW()
        WHERE id = $1::uuid
        `,
        [draft.id],
      );


      // ========================================================
      // 13. CEK APPROVAL TERAKHIR
      // ========================================================

      const approvalRes =
        await client.query(
          `
          SELECT
            id,
            status
          FROM companies.approvals
          WHERE entity_type = 'setup_draft'
            AND entity_id = $1::uuid
          ORDER BY created_at DESC
          LIMIT 1
          FOR UPDATE
          `,
          [draft.id],
        );

      const existingApproval =
        approvalRes.rows[0];


      // ========================================================
      // SUDAH PENDING
      // ========================================================

      if (
        existingApproval?.status ===
        "pending"
      ) {

        await client.query(
          `
          UPDATE core.users
          SET
            has_paid = TRUE,
            status_setup = 'waiting_approval',
            is_approved = FALSE,
            updated_at = NOW()
          WHERE id = $1::uuid
          `,
          [userId],
        );

        await client.query(
          "COMMIT",
        );

        return {
          success: true,

          draft_id:
            draft.id,

          transaction_id:
            financeTransactionId,

          ledger_id:
            ledgerId,

          status_setup:
            "waiting_approval",

          message:
            "Pembayaran sudah tercatat. Setup sedang menunggu approval Super Admin.",
        };
      }


      // ========================================================
      // SUDAH APPROVED
      // ========================================================

      if (
        existingApproval?.status ===
        "approved"
      ) {

        throw new BadRequestException(
          "Setup sudah disetujui",
        );
      }


      // ========================================================
      // 14. APPROVAL BARU
      // ========================================================

      await client.query(
        `
        INSERT INTO companies.approvals
        (
          company_id,
          entity_type,
          entity_id,
          status,
          requested_by,
          created_at
        )
        VALUES
        (
          $1::uuid,
          'setup_draft',
          $2::uuid,
          'pending',
          $3::uuid,
          NOW()
        )
        `,
        [
          systemCompanyId,
          draft.id,
          userId,
        ],
      );


      // ========================================================
      // 15. USER -> WAITING APPROVAL
      // ========================================================

      await client.query(
        `
        UPDATE core.users
        SET
          has_paid = TRUE,
          status_setup = 'waiting_approval',
          is_approved = FALSE,
          updated_at = NOW()
        WHERE id = $1::uuid
        `,
        [userId],
      );


      // ========================================================
      // 16. COMMIT
      // ========================================================

      await client.query(
        "COMMIT",
      );

      return {
        success: true,

        draft_id:
          draft.id,

        transaction_id:
          financeTransactionId,

        ledger_id:
          ledgerId,

        status_setup:
          "waiting_approval",

        message:
          "Pembayaran berhasil. Menunggu approval Super Admin.",
      };

    } catch (err) {

      await client.query(
        "ROLLBACK",
      );

      throw err;

    } finally {

      client.release();

    }
  }


  // ============================================================
  // SEARCH PATH
  // ============================================================

  private async setSearchPath(
    client: PoolClient,
  ) {

    await client.query(
      `
      SET search_path TO
        public,
        core,
        companies,
        finance,
        operations,
        system
      `,
    );
  }
}
