// ==============================================================
// apps/api/src/system/setup-awal/setup.awal.service.ts
// ==============================================================

import {
  Injectable,
  BadRequestException,
  Inject,
} from "@nestjs/common";

import {
  Pool,
  PoolClient,
} from "pg";

import {
  UploadService,
} from "../../../upload/company-logo/upload.service";

import {
  PaymentConfirmationService,
} from "../../billing/payment-confirmation/payment-confirmation.service";
import type {
  PaymentConfirmationInput,
} from "../../billing/payment-confirmation/payment-confirmation.service";

@Injectable()
export class SetupAwalService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,

    private readonly uploadService:
      UploadService,

    private readonly paymentConfirmationService:
      PaymentConfirmationService,
  ) {}

  // ============================================================
  // START SETUP
  // ============================================================

  async startSetup(
    userId: string,
  ) {
    const result = await this.pool.query(
      `SELECT u.status_setup, d.payment_deadline_at
       FROM core.users u
       LEFT JOIN LATERAL (
         SELECT payment_deadline_at FROM companies.setup_drafts
         WHERE user_id = u.id ORDER BY updated_at DESC LIMIT 1
       ) d ON TRUE
       WHERE u.id = $1::uuid`,
      [userId],
    );
    if (!["ready_for_payment", "waiting_payment"].includes(String(result.rows[0]?.status_setup))) {
      throw new BadRequestException("Pembayaran baru dapat dimulai setelah verifikasi dokumen dan data perusahaan disetujui.");
    }
    if (!result.rows[0]?.payment_deadline_at || new Date(result.rows[0].payment_deadline_at).getTime() <= Date.now()) {
      throw new BadRequestException("Batas waktu pembayaran onboarding telah berakhir. Mulai pengajuan onboarding kembali.");
    }

    return {
      success: true,

      status_setup: "ready_for_payment",
    };
  }


  // ============================================================
  // GET LATEST INVOICE
  // ============================================================

  async getLatestInvoice(
    userId: string,
  ) {

    const res =
      await this.pool.query(
        `
        SELECT
          id AS invoice_id,
          amount,
          status,
          created_at,
          source_type,
          payment_deadline_at

        FROM system.system_invoices

        WHERE user_id = $1::uuid
          AND status = 'unpaid'

        ORDER BY created_at DESC

        LIMIT 1
        `,
        [userId],
      );

    const invoice =
      res.rows[0];

    if (!invoice) {

      throw new BadRequestException(
        "Invoice tidak ditemukan",
      );

    }

    if (invoice.status !== "unpaid") {
      throw new BadRequestException("Invoice tidak lagi dapat dibayar.");
    }

    if (String(invoice.source_type ?? "").toUpperCase().endsWith("_RENEWAL")) {
      return invoice;
    }

    const tenantRequest = await this.pool.query(
      `SELECT payment_deadline_at FROM core.tenant_onboarding_requests
       WHERE user_id = $1::uuid AND status = 'WAITING_PAYMENT'
       ORDER BY created_at DESC LIMIT 1`,
      [userId],
    );
    if (tenantRequest.rowCount) {
      const deadline = tenantRequest.rows[0]?.payment_deadline_at;
      if (deadline && new Date(deadline).getTime() <= Date.now()) {
        throw new BadRequestException("Batas waktu pembayaran onboarding Tenant telah berakhir.");
      }
    } else {
      const draft = await this.pool.query(
        `SELECT payment_deadline_at FROM companies.setup_drafts
         WHERE user_id = $1::uuid ORDER BY updated_at DESC LIMIT 1`,
        [userId],
      );
      const deadline = draft.rows[0]?.payment_deadline_at;
      if (!deadline || new Date(deadline).getTime() <= Date.now()) {
        throw new BadRequestException("Batas waktu pembayaran onboarding telah berakhir.");
      }
    }

    return invoice;
  }

  async resolveSystemBankAccount(bankAccountId?: string, bankCode?: string) {
    const accountId = String(bankAccountId ?? "").trim() || null;
    const code = accountId ? null : String(bankCode ?? "").trim() || null;
    const result = await this.pool.query(
      `SELECT ca.id, ca.account_code, ca.account_name, ca.bank_name, ca.bank_logo
       FROM finance.cash_accounts ca
       JOIN system.system_company sc ON sc.id = ca.company_id AND sc.is_active = TRUE
       WHERE ca.account_type = 'BANK'
         AND ca.is_active = TRUE
         AND ca.tenant_id IS NULL
         AND ca.company_id = (
           SELECT id FROM system.system_company
           WHERE is_active = TRUE ORDER BY created_at ASC LIMIT 1
         )
         AND ($1::uuid IS NULL OR ca.id = $1::uuid)
         AND ($2::text IS NULL OR UPPER(COALESCE(ca.account_code, '')) = UPPER($2::text))
       ORDER BY ca.created_at ASC
       LIMIT 2`,
      [accountId, code],
    );
    if (!result.rowCount) {
      throw new BadRequestException("Rekening VA yang dipilih tidak aktif atau bukan rekening System.");
    }
    if (result.rowCount > 1) {
      throw new BadRequestException("Kode rekening VA cocok dengan beberapa rekening. Pilih rekening secara spesifik.");
    }
    return result.rows[0];
  }

  async getReviewStatus(userId: string) {
    const result = await this.pool.query(
      `SELECT
         CASE
           WHEN u.status_setup = 'waiting_verification' THEN 'verification_pending'
           WHEN u.status_setup IN ('ready_for_payment', 'waiting_payment') THEN 'verification_approved'
           WHEN u.status_setup = 'waiting_approval' THEN 'onboarding_waiting'
           WHEN v.status = 'REJECTED' THEN 'verification_rejected'
           ELSE d.status
         END AS review_status,
         v.status AS verification_status,
         v.rejection_reason
       FROM companies.setup_drafts d
       JOIN core.users u ON u.id = d.user_id
       LEFT JOIN LATERAL (
         SELECT status, rejection_reason
         FROM core.user_verifications
         WHERE user_id = d.user_id
         ORDER BY submitted_at DESC, created_at DESC
         LIMIT 1
       ) v ON TRUE
       WHERE d.user_id = $1::uuid
       ORDER BY d.updated_at DESC
       LIMIT 1`,
      [userId],
    );
    return result.rows[0] || null;
  }

  async getPaymentExpirySettings() {
    const result = await this.pool.query(
      `SELECT payment_expiry_days, tenant_payment_expiry_days,
              company_payment_grace_days,
              unit_payment_grace_days, tenant_payment_grace_days,
              addon_payment_grace_days,
              inactive_company_retention_months,
              inactive_unit_retention_months, inactive_tenant_retention_months,
              inactive_addon_retention_months, updated_at
       FROM system.onboarding_settings WHERE id = 1 LIMIT 1`,
    );
    return result.rows[0] ?? null;
  }

  async updateLifecycleSetting(settingKey: string, duration: number, adminId: string) {
    const allowedColumns: Record<string, string> = {
      payment_expiry_days: "payment_expiry_days",
      tenant_payment_expiry_days: "tenant_payment_expiry_days",
      company_payment_grace_days: "company_payment_grace_days",
      unit_payment_grace_days: "unit_payment_grace_days",
      tenant_payment_grace_days: "tenant_payment_grace_days",
      addon_payment_grace_days: "addon_payment_grace_days",
      inactive_company_retention_months: "inactive_company_retention_months",
      inactive_unit_retention_months: "inactive_unit_retention_months",
      inactive_tenant_retention_months: "inactive_tenant_retention_months",
      inactive_addon_retention_months: "inactive_addon_retention_months",
    };
    const column = allowedColumns[settingKey];
    if (!column) {
      throw new BadRequestException("Aturan masa berlaku tidak dikenal.");
    }
    const graceSetting = settingKey.endsWith("_payment_grace_days");
    const daySetting = settingKey === "payment_expiry_days" || settingKey === "tenant_payment_expiry_days" || graceSetting;
    const maxDuration = daySetting ? 3650 : 120;
    const minDuration = graceSetting ? 0 : 1;
    const unit = daySetting ? "hari" : "bulan";
    if (!Number.isInteger(duration) || duration < minDuration || duration > maxDuration) {
      throw new BadRequestException(`Masa berlaku harus berupa bilangan bulat antara ${minDuration} sampai ${maxDuration} ${unit}.`);
    }
    const result = await this.pool.query(
      `INSERT INTO system.onboarding_settings (id, ${column}, updated_by, updated_at)
       VALUES (1, $1, $2::uuid, NOW())
       ON CONFLICT (id) DO UPDATE
       SET ${column} = EXCLUDED.${column},
           updated_by = EXCLUDED.updated_by,
           updated_at = NOW()
       RETURNING payment_expiry_days, tenant_payment_expiry_days,
                 company_payment_grace_days,
                 unit_payment_grace_days, tenant_payment_grace_days,
                 addon_payment_grace_days,
                 inactive_company_retention_months,
                 inactive_unit_retention_months, inactive_tenant_retention_months,
                 inactive_addon_retention_months, updated_at`,
      [duration, adminId],
    );
    return result.rows[0];
  }


  // ============================================================
  // GET PAYMENT STATUS
  // ============================================================

  async getPaymentStatus(
    userId: string,
    invoiceId?: string,
  ) {

    const res =
      await this.pool.query(
        `
        SELECT status

        FROM system.system_invoices

        WHERE user_id = $1::uuid
          AND ($2::uuid IS NULL OR id = $2::uuid)

        ORDER BY created_at DESC

        LIMIT 1
        `,
        [userId, invoiceId ?? null],
      );

    const status =
      res.rows[0]?.status ||
      "unpaid";

    return {

      paid:
        status === "paid",

      status:
        status.toUpperCase(),

    };
  }


  // ============================================================
  // SUBMIT SETUP
  //
  // HANYA:
  // - simpan/update setup draft
  // - buat invoice
  // - user -> waiting_payment
  //
  // TIDAK:
  // - membuat company
  // - membuat tenant
  // - membuat unit
  // - mengisi company_id user
  // ============================================================

  async submitSetup(
    userId: string,
    body: any,
    files: any,
  ) {

    const verificationStage = body?.stage === "verification";

    const client =
      await this.pool.connect();

    try {

      await this.setSearchPath(
        client,
      );

      await client.query(
        "BEGIN",
      );


      // ========================================================
      // USER
      // ========================================================

      const userRes =
        await client.query(
          `
          SELECT *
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

      if (!verificationStage && !["ready_for_payment", "waiting_payment"].includes(String(user.status_setup))) {
        throw new BadRequestException("Pengajuan belum disetujui untuk pembayaran.");
      }

      if (!verificationStage) {
        const deadlineResult = await client.query(
          `SELECT payment_deadline_at
           FROM companies.setup_drafts
           WHERE user_id = $1::uuid
           ORDER BY updated_at DESC
           LIMIT 1
           FOR UPDATE`,
          [userId],
        );
        const deadline = deadlineResult.rows[0]?.payment_deadline_at;
        if (!deadline || new Date(deadline).getTime() <= Date.now()) {
          throw new BadRequestException("Batas waktu pembayaran onboarding telah berakhir. Mulai pengajuan onboarding kembali.");
        }
      }

      if (user.company_id) {

        throw new BadRequestException(
          "User sudah memiliki company",
        );

      }

      if (
        ["waiting_approval", "waiting_verification", "completed"].includes(String(user.status_setup)) &&
        !(verificationStage && user.status_setup === "waiting_verification")
      ) {

        throw new BadRequestException(
          "Setup sudah dikunci",
        );

      }

      // Company onboarding uses the same personal identity gate as store
      // onboarding. Keep this check server-side so direct API submissions
      // cannot skip the Biodata Pribadi and KTP/selfie steps.
      const identityRes = await client.query(
        `
        SELECT
          COALESCE(NULLIF(BTRIM(p.full_name), ''), u.nama) AS full_name,
          COALESCE(NULLIF(BTRIM(p.phone), ''), u.no_hp) AS phone,
          p.nik,
          p.tanggal_lahir,
          COALESCE(NULLIF(BTRIM(p.address), ''), primary_address.address_line) AS address,
          verification.status AS verification_status,
          verification.ktp_photo_url,
          verification.selfie_photo_url
        FROM core.users u
        LEFT JOIN core.user_profiles p ON p.user_id = u.id
        LEFT JOIN LATERAL (
          SELECT address_line
          FROM core.user_addresses
          WHERE user_id = u.id AND is_active = TRUE
          ORDER BY is_primary DESC, created_at DESC
          LIMIT 1
        ) primary_address ON TRUE
        LEFT JOIN LATERAL (
          SELECT status, ktp_photo_url, selfie_photo_url
          FROM core.user_verifications
          WHERE user_id = u.id
          ORDER BY submitted_at DESC, created_at DESC
          LIMIT 1
        ) verification ON TRUE
        WHERE u.id = $1::uuid
        LIMIT 1
        `,
        [userId],
      );
      const identity = identityRes.rows[0];
      if (
        !identity?.full_name?.trim() ||
        String(identity.phone || '').replace(/\D/g, '').length < 6 ||
        !/^\d{16}$/.test(String(identity.nik || '').trim()) ||
        !identity.tanggal_lahir ||
        !identity.address?.trim()
      ) {
        throw new BadRequestException(
          'Lengkapi nama, nomor HP, NIK 16 digit, tanggal lahir, dan alamat di Biodata Pribadi sebelum mendaftarkan perusahaan.',
        );
      }
      const actualVerificationStatus = String(identity.verification_status || '').toUpperCase();
      if (
        (verificationStage
          ? !["PENDING", "APPROVED"].includes(actualVerificationStatus)
          : actualVerificationStatus !== "APPROVED") ||
        !identity.ktp_photo_url ||
        !identity.selfie_photo_url
      ) {
        throw new BadRequestException(
          verificationStage
            ? 'Ajukan foto KTP dan selfie terlebih dahulu sebelum mengirim data perusahaan untuk verifikasi.'
            : 'Pengajuan dokumen pemilik harus disetujui admin sebelum pembayaran dapat dilanjutkan.',
        );
      }

      // ========================================================
      // SYSTEM COMPANY
      //
      // User sedang melakukan Premium Onboarding.
      // company_id ini adalah milik System,
      // BUKAN company milik user.
      //
      // Tidak mengisi core.users.company_id.
      // ========================================================

      const systemCompanyRes =
        await client.query(
          `
          SELECT
            id
          FROM system.system_company
          WHERE is_active = TRUE
          ORDER BY created_at ASC
          LIMIT 1
          `,
        );

      const systemCompany =
        systemCompanyRes.rows[0];

      if (!systemCompany) {

        throw new BadRequestException(
          "System Company aktif tidak ditemukan",
        );

      }

      const systemCompanyId =
        systemCompany.id;

      // ========================================================
      // PARSE BODY
      // ========================================================

      let {
        company,
        unit_usaha,
        pricing,
      } = body;

      try {

        if (
          typeof company ===
          "string"
        ) {

          company =
            JSON.parse(
              company,
            );

        }

        if (
          typeof unit_usaha ===
          "string"
        ) {

          unit_usaha =
            JSON.parse(
              unit_usaha,
            );

        }

        if (
          typeof pricing ===
          "string"
        ) {

          pricing =
            JSON.parse(
              pricing,
            );

        }

      } catch {

        throw new BadRequestException(
          "Format data setup tidak valid",
        );

      }


      // ========================================================
      // VALIDASI COMPANY
      // ========================================================

      if (
        !company?.nama_perusahaan
      ) {

        throw new BadRequestException(
          "Nama perusahaan wajib",
        );

      }

      const provinceId = String(company.provinsi_id ?? company.provinceId ?? "").trim();
      const regencyId = String(company.kabupaten_id ?? company.regencyId ?? "").trim();
      const latitude = company.latitude == null || company.latitude === "" ? NaN : Number(company.latitude);
      const longitude = company.longitude == null || company.longitude === "" ? NaN : Number(company.longitude);

      if (!provinceId || !regencyId) {
        throw new BadRequestException("Provinsi dan kabupaten/kota perusahaan wajib dipilih.");
      }
      if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
        throw new BadRequestException("Titik lokasi perusahaan belum valid. Pilih lokasi pada peta.");
      }
      if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        throw new BadRequestException("Titik lokasi perusahaan belum valid. Pilih lokasi pada peta.");
      }

      const regionResult = await client.query(
        `SELECT p.name AS provinsi_name, k.name AS kabupaten_name
         FROM wilayah.provinsi p
         JOIN wilayah.kabupaten k ON k.provinsi_id::text = p.id::text
         WHERE p.id::text = $1 AND k.id::text = $2
         LIMIT 1`,
        [provinceId, regencyId],
      );
      const region = regionResult.rows[0];
      if (!region) {
        throw new BadRequestException("Kabupaten/kota tidak sesuai dengan provinsi yang dipilih.");
      }

      // Normalize all location fields before persisting the company_data JSONB.
      // The draft remains the source of truth until the company is approved.
      company = {
        ...company,
        provinsi_id: provinceId,
        provinsi_name: region.provinsi_name,
        kabupaten_id: regencyId,
        kabupaten_name: region.kabupaten_name,
        latitude,
        longitude,
      };


      // ========================================================
      // VALIDASI UNIT USAHA
      // ========================================================

      if (
        !unit_usaha ||
        typeof unit_usaha !==
          "object"
      ) {

        throw new BadRequestException(
          "Unit usaha wajib",
        );

      }


      // ========================================================
      // PRICING
      // ========================================================

      const total =
        Number(
          pricing?.total ||
          0,
        );

      if (
        !Number.isFinite(
          total,
        ) ||
        total < 0
      ) {

        throw new BadRequestException(
          "Total pricing tidak valid",
        );

      }


      // ========================================================
      // COMPANY LOGO
      // ========================================================

      let companyLogo:
        string | null =
        null;

      if (
        files?.company_logo?.[0]
      ) {

        companyLogo =
          await this.uploadService
            .saveCompanyLogo(
              userId,
              files.company_logo[0],
            );

      }


      // ========================================================
      // CARI DRAFT
      // ========================================================

      const existingDraft =
        await client.query(
          `
          SELECT id, company_data, payment_deadline_at
          FROM companies.setup_drafts
          WHERE user_id = $1::uuid
          ORDER BY updated_at DESC
          LIMIT 1
          FOR UPDATE
          `,
          [userId],
        );

      const draft = existingDraft.rows[0] ?? null;

      let draftId:
        string;


      // ========================================================
      // UPDATE DRAFT
      // ========================================================

      if (draft) {

        draftId = draft.id;

        const previousCompanyData = draft.company_data && typeof draft.company_data === "object"
          ? draft.company_data
          : {};
        const mergedCompanyData = { ...previousCompanyData, ...company };

        await client.query(
          `
          UPDATE companies.setup_drafts
          SET
            company_id = $2::uuid,
            company_data = $3::jsonb,
            unit_usaha_data = $4::jsonb,
            pricing_data = $5::jsonb,
            company_logo = COALESCE(
              $6,
              company_logo
            ),
            status = 'pending',
            updated_at = NOW()
          WHERE id = $1::uuid
          `,
          [
            draftId,

            systemCompanyId,

            JSON.stringify(mergedCompanyData),

            JSON.stringify(
              unit_usaha,
            ),

            JSON.stringify(
              pricing,
            ),

            companyLogo,
          ],
        );

      }


      // ========================================================
      // INSERT DRAFT
      // ========================================================

      else {

        const draftResult =
          await client.query(
            `
            INSERT INTO companies.setup_drafts
            (
              user_id,
              company_id,
              company_data,
              unit_usaha_data,
              pricing_data,
              company_logo,
              status,
              created_at,
              updated_at
            )

            VALUES
            (
              $1::uuid,
              $2::uuid,
              $3::jsonb,
              $4::jsonb,
              $5::jsonb,
              $6,
              'pending',
              NOW(),
              NOW()
            )

            RETURNING id
            `,
            [
              userId,

              systemCompanyId,

              JSON.stringify(
                company,
              ),

              JSON.stringify(
                unit_usaha,
              ),

              JSON.stringify(
                pricing,
              ),

              companyLogo,
            ],
          );

        draftId =
          draftResult.rows[0].id;

      }

      const paymentDeadlineAt = draft?.payment_deadline_at;
      if (
        !verificationStage &&
        (!paymentDeadlineAt || new Date(paymentDeadlineAt).getTime() <= Date.now())
      ) {
        throw new BadRequestException(
          "Batas waktu pembayaran onboarding telah berakhir. Mulai pengajuan onboarding kembali.",
        );
      }

      // Before payment, keep the complete company submission as a reviewable
      // draft. The admin verification decision unlocks the payment step.
      if (verificationStage) {
        await client.query(
          `INSERT INTO companies.approvals
             (company_id, entity_type, entity_id, status, requested_by, created_at)
           SELECT $1::uuid, 'setup_draft_verification', $2::uuid, 'pending', $3::uuid, NOW()
           WHERE NOT EXISTS (
             SELECT 1 FROM companies.approvals
             WHERE company_id = $1::uuid
               AND entity_type = 'setup_draft_verification'
               AND entity_id = $2::uuid
               AND status = 'pending'
           )`,
          [systemCompanyId, draftId, userId],
        );
        await client.query(
          `UPDATE core.users
           SET status_setup = 'waiting_verification', is_approved = FALSE, updated_at = NOW()
           WHERE id = $1::uuid`,
          [userId],
        );
        await client.query("COMMIT");
        return {
          success: true,
          draft_id: draftId,
          status_setup: "waiting_verification",
          message: "Data perusahaan dan dokumen pemilik dikirim untuk ditinjau sebelum pembayaran.",
        };
      }


      // ========================================================
      // USER -> WAITING PAYMENT
      // ========================================================

      await client.query(
        `
        UPDATE core.users
        SET
          deposit_amount = $2,
          status_setup = 'waiting_payment',
          is_approved = false,
          updated_at = NOW()
        WHERE id = $1::uuid
        `,
        [
          userId,
          total,
        ],
      );


      // ========================================================
      // INVOICE
      //
      // company_id MASIH NULL
      // karena company belum dibuat.
      // ========================================================

      const existingInvoice =
        await client.query(
          `
          SELECT id
          FROM system.system_invoices
          WHERE user_id = $1::uuid
            AND status = 'unpaid'
          ORDER BY created_at DESC
          LIMIT 1
          `,
          [userId],
        );

      if (
        existingInvoice.rowCount ===
        0
      ) {

        await client.query(
          `
          INSERT INTO system.system_invoices
          (
            invoice_no,
            user_id,
            company_id,
            amount,
            status,
            source_type,
            payment_deadline_at,
            created_at
          )

          VALUES
          (
            $1,
            $2::uuid,
            NULL,
            $3,
            'unpaid',
            'COMPANY_ONBOARDING',
            $4::timestamptz,
            NOW()
          )
          `,
          [
            `INV-${Date.now()}`,
            userId,
            total,
            paymentDeadlineAt,
          ],
        );
      } else {
        await client.query(
          `UPDATE system.system_invoices
           SET amount=$2, source_type='COMPANY_ONBOARDING', payment_deadline_at=$3::timestamptz
           WHERE id=$1::uuid AND status='unpaid'`,
          [existingInvoice.rows[0].id, total, paymentDeadlineAt],
        );
      }


      await client.query(
        "COMMIT",
      );


      return {

        success:
          true,

        draft_id:
          draftId,

        status_setup:
          "waiting_payment",

        message:
          "Setup berhasil disimpan. Silakan melakukan pembayaran.",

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
  // SUBMIT ORGANIZER SETUP
  // ============================================================

  async submitOrganizerSetup(
    userId: string,
    body: any,
  ) {

    const client =
      await this.pool.connect();

    try {

      await this.setSearchPath(
        client,
      );

      await client.query(
        "BEGIN",
      );


      // ========================================================
      // ROLE CHECK
      // ========================================================

      const roleCheck =
        await client.query(
          `
          SELECT 1

          FROM core.user_roles ur

          JOIN core.roles r
            ON r.id = ur.role_id

          WHERE ur.user_id = $1

            AND LOWER(r.name) IN (
              'buyer',
              'seller',
              'owner'
            )

          LIMIT 1
          `,
          [userId],
        );

      if (
        roleCheck.rowCount ===
        0
      ) {

        throw new BadRequestException(
          "User tidak memiliki izin daftar organizer",
        );

      }


      // ========================================================
      // CEK APPROVAL ORGANIZER
      // ========================================================

      const existingEO =
        await client.query(
          `
          SELECT 1

          FROM system.approvals

          WHERE entity_type =
            'organizer'

            AND entity_id =
              $1

            AND status IN (
              'pending',
              'approved'
            )

          LIMIT 1
          `,
          [userId],
        );

      if (
        existingEO.rowCount >
        0
      ) {

        throw new BadRequestException(
          "Pendaftaran Organizer sudah ada",
        );

      }


      // ========================================================
      // APPROVAL ORGANIZER
      // ========================================================

      await client.query(
        `
        INSERT INTO system.approvals
        (
          entity_type,
          entity_id,
          status,
          requested_by,
          created_at
        )

        VALUES
        (
          'organizer',
          $1,
          'pending',
          $2,
          NOW()
        )
        `,
        [
          userId,
          userId,
        ],
      );


      // ========================================================
      // USER
      // ========================================================

      await client.query(
        `
        UPDATE core.users
        SET
          is_approved = false,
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
  // CONFIRM PAYMENT
  //
  // LOGIKA PEMBAYARAN SUDAH DIPINDAHKAN KE:
  //
  // system/billing/payment-confirmation/
  //
  // SetupAwalService HANYA MENJADI FACADE.
  // ============================================================

  async confirmPayment(
    userId: string,
    payment: PaymentConfirmationInput,
  ) {

    return this.paymentConfirmationService
      .confirmPayment(
        userId,
        payment,
      );

  }


  // ============================================================
  // VA INFO
  // ============================================================

  async getVAInfo(
    userId: string,
  ) {

    const res =
      await this.pool.query(
        `
        SELECT deposit_amount

        FROM core.users

        WHERE id = $1::uuid
        `,
        [userId],
      );

    return {

      total:
        Number(
          res.rows[0]
            ?.deposit_amount ||
          0,
        ),

    };
  }


  // ============================================================
  // PRICING LIST
  // ============================================================

  async getPricingForSetupUser() {

    const res =
      await this.pool.query(
        `
        SELECT
          p.bidang_usaha_kode,
          b.sector_uuid,
          b.nama,
          p.price,
          p.discount_rp,
          p.discount_pct,
          p.final_price

        FROM operations.pricing_bidang_usaha p

        JOIN operations.bidang_usaha b
          ON b.kode =
            p.bidang_usaha_kode

        WHERE p.is_active =
          TRUE
        `,
      );

    return res.rows;
  }

  async getTaxesForSetupUser() {
    const result = await this.pool.query(
      `SELECT id, code, category, type, name, rate
       FROM system.tax_types
       WHERE system_company_id = (
         SELECT id
         FROM system.system_company
         WHERE is_active = TRUE
         ORDER BY created_at ASC
         LIMIT 1
       )
         AND is_active = TRUE
         AND category = 'PPN'
       ORDER BY name ASC`,
    );

    return result.rows.map((row) => ({
      id: String(row.id),
      code: String(row.code ?? ""),
      category: String(row.category),
      type: String(row.type ?? ""),
      name: String(row.name ?? "PPN"),
      rate: Number(row.rate ?? 0),
    }));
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
        operations,
        system
      `,
    );

  }


  // ============================================================
  // GENERATE UNIQUE SLUG
  //
  // Akan dipakai nanti oleh approval handler
  // saat company benar-benar dibuat.
  // ============================================================

  private async generateUniqueSlug(
    client: PoolClient,
    name: string,
  ) {

    const base =
      name
        .toLowerCase()
        .replace(
          /[^a-z0-9]+/g,
          "-",
        )
        .replace(
          /(^-|-$)/g,
          "",
        );

    let slug =
      base;

    let i = 1;

    while (true) {

      const exists =
        await client.query(
          `
          SELECT 1

          FROM core.tenants

          WHERE slug =
            $1

          LIMIT 1
          `,
          [slug],
        );

      if (
        exists.rowCount ===
        0
      ) {

        return slug;

      }

      slug =
        `${base}-${i++}`;

    }
  }
}
