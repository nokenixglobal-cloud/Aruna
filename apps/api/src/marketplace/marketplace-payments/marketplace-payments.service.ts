import { BadRequestException, ForbiddenException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { randomInt, randomUUID } from "crypto";
import { DataSource } from "typeorm";
import { NotificationsService } from "../../notifications/notifications.service";

type MarketplacePaymentPayload = {
  order_ids?: string[];
  payment_method_id?: string;
  cash_account_id?: string | null;
};

@Injectable()
export class MarketplacePaymentsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly notifications: NotificationsService,
  ) {}

  private get mode() {
    return process.env.MARKETPLACE_PAYMENT_PROVIDER ?? (process.env.NODE_ENV === "production" ? "xendit" : "mock");
  }

  private assertMockEnabled() {
    if (this.mode !== "mock" || process.env.NODE_ENV === "production") {
      throw new ServiceUnavailableException("Pembayaran marketplace belum aktif. Provider pembayaran masih menunggu konfigurasi dan verifikasi.");
    }
  }

  async createSession(userId: string, payload: MarketplacePaymentPayload) {
    this.assertMockEnabled();
    if (!payload.payment_method_id) throw new BadRequestException("Pilih metode pembayaran yang tersedia.");

    const systemCompanyRows = await this.dataSource.query(
      `SELECT id FROM system.system_company WHERE is_active = TRUE ORDER BY created_at ASC LIMIT 1`,
    );
    const systemCompanyId = systemCompanyRows[0]?.id;
    if (!systemCompanyId) throw new ServiceUnavailableException("Data System Company aktif belum tersedia.");

    const methods = await this.dataSource.query(
      `SELECT id, code, name, type, description, icon
       FROM finance.payment_methods
       WHERE id = $1::uuid AND company_id = $2::uuid AND tenant_id IS NULL
         AND is_active = TRUE AND is_public = TRUE
       LIMIT 1`,
      [payload.payment_method_id, systemCompanyId],
    );
    const method = methods[0];
    if (!method) throw new BadRequestException("Metode pembayaran System tidak aktif atau tidak tersedia.");

    const methodLabel = `${method.type ?? ""} ${method.code ?? ""} ${method.name ?? ""}`;
    const isQris = /QRIS|\bQR\b/i.test(methodLabel);
    const isEwallet = /E.?WALLET|WALLET/i.test(methodLabel);
    const isBankTransfer = !isQris && !isEwallet && /BANK|TRANSFER|VIRTUAL.?ACCOUNT|\bVA\b/i.test(methodLabel);
    if (!isQris && !isEwallet && !isBankTransfer) {
      throw new BadRequestException("Metode ini belum didukung checkout. Pilih QRIS, Virtual Account, atau e-wallet.");
    }

    let account: any = null;
    if (isBankTransfer) {
      if (!payload.cash_account_id) throw new BadRequestException("Pilih bank untuk Virtual Account.");
      const accounts = await this.dataSource.query(
        `SELECT id, company_id, account_name, account_number, account_holder_name, account_code, bank_name, bank_logo
         FROM finance.cash_accounts
         WHERE id = $1::uuid AND company_id = $2::uuid AND tenant_id IS NULL
           AND account_type = 'BANK' AND is_active = TRUE
         LIMIT 1`,
        [payload.cash_account_id, systemCompanyId],
      );
      account = accounts[0];
      if (!account) throw new BadRequestException("Bank System tidak aktif atau tidak tersedia.");
    } else {
      if (payload.cash_account_id) throw new BadRequestException("Bank hanya dipilih untuk metode Virtual Account.");
      const channel = isQris ? "QRIS" : String(method.code ?? "").trim().toUpperCase();
      const accounts = await this.dataSource.query(
        `SELECT ca.id, ca.account_name, ca.account_number, ca.account_holder_name,
                ca.account_code, ca.bank_name, ca.bank_logo, ca.company_id
         FROM finance.cash_accounts ca
         JOIN finance.cash_account_payment_channels channel
           ON channel.cash_account_id = ca.id
          AND UPPER(channel.payment_channel) = $2
          AND (channel.company_id = ca.company_id OR channel.company_id IS NULL)
          AND channel.tenant_id IS NULL AND channel.unit_uuid IS NULL
         WHERE ca.company_id = $1::uuid AND ca.tenant_id IS NULL
           AND ca.account_type = 'BANK' AND ca.is_active = TRUE
         ORDER BY ca.created_at ASC LIMIT 2`,
        [systemCompanyId, channel],
      );
      if (!accounts.length) {
        throw new BadRequestException(`Rekening penerima ${channel} belum dikonfigurasi pada akun Kas/Bank System.`);
      }
      if (accounts.length > 1) {
        throw new BadRequestException(`Terdapat lebih dari satu rekening penerima ${channel}. Atur satu rekening penerima agar pencatatan tidak salah.`);
      }
      account = accounts[0];
    }

    const orderIds = [...new Set(payload.order_ids ?? [])];
    if (!orderIds.length || orderIds.length !== (payload.order_ids ?? []).length) {
      throw new BadRequestException("Pesanan pembayaran tidak valid.");
    }

    return this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT id, order_number, total_amount, payment_status
         FROM inventory.orders
         WHERE id = ANY($1::uuid[]) AND customer_user_id = $2::uuid
         FOR UPDATE`,
        [orderIds, userId],
      );
      if (rows.length !== orderIds.length) throw new ForbiddenException("Sebagian pesanan tidak ditemukan atau bukan milik akun ini.");
      if (rows.some((row: any) => !["UNPAID", "unpaid", "PENDING", "pending"].includes(String(row.payment_status)))) {
        throw new BadRequestException("Ada pesanan yang sudah memiliki status pembayaran lain.");
      }
      const waitingForShippingQuote = await manager.query(
        `SELECT order_number FROM inventory.orders
         WHERE id = ANY($1::uuid[])
           AND UPPER(COALESCE(shipping_status, '')) IN ('QUOTE_PENDING', 'QUOTE_OFFERED')`,
        [orderIds],
      );
      if (waitingForShippingQuote.length) {
        throw new BadRequestException("Pembayaran belum dapat dilakukan. Tunggu penjual mengirim penawaran ongkir, lalu setujui penawarannya.");
      }

      await manager.query(
        `UPDATE marketplace.payment_sessions
         SET status = 'EXPIRED', updated_at = now()
         WHERE user_id = $1::uuid AND status = 'PENDING' AND expires_at <= now()
           AND order_ids && $2::uuid[]`,
        [userId, orderIds],
      );
      const pending = await manager.query(
        `SELECT id FROM marketplace.payment_sessions
         WHERE user_id = $1::uuid AND status = 'PENDING' AND expires_at > now()
           AND order_ids && $2::uuid[] LIMIT 1`,
        [userId, orderIds],
      );
      if (pending.length) throw new BadRequestException("Pesanan ini sudah memiliki sesi pembayaran yang masih aktif.");

      const amount = rows.reduce((sum: number, row: any) => sum + Number(row.total_amount || 0), 0);
      if (!(amount > 0)) throw new BadRequestException("Nominal pembayaran harus lebih dari nol.");

      const id = randomUUID();
      const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
      const reference = `MOCK-${randomInt(100000000, 999999999)}`;
      const paymentMethod = isQris ? "QRIS" : isEwallet ? "EWALLET" : "VIRTUAL_ACCOUNT";
      const bankName = account?.bank_name || account?.account_name;
      const channel = isBankTransfer ? (account?.account_code || bankName) : method.code;
      const instructions = isQris
        ? {
            title: "QRIS Marketplace (Simulasi)",
            qr_payload: `ARUNA-MOCK-PAYMENT|${id}|${reference}|${amount}`,
            note: "QR ini hanya untuk pratinjau alur checkout dan tidak dapat digunakan untuk membayar. QRIS Xendit akan menggantikan data simulasi setelah integrasi aktif.",
          }
        : isBankTransfer
          ? {
              title: `Virtual Account ${bankName} (Simulasi)`,
              account_number: `88${String(randomInt(0, 100000000000000)).padStart(14, "0")}`,
              account_name: "ARUNA MARKETPLACE (SIMULASI)",
              bank_logo: account?.bank_logo || undefined,
              bank_name: bankName,
              note: "Nomor Virtual Account ini hanya simulasi dan tidak dapat digunakan untuk transfer. VA Xendit akan menggantikannya setelah integrasi aktif.",
            }
          : {
              title: `${method.name} (Simulasi)`,
              note: "Instruksi pembayaran e-wallet nyata belum tersedia. Provider pembayaran masih menunggu konfigurasi dan verifikasi.",
            };
      const details = { ...instructions, simulated: true, order_numbers: rows.map((row: any) => row.order_number) };

      await manager.query(
        `INSERT INTO marketplace.payment_sessions
          (id, user_id, order_ids, provider, payment_method, channel_code, reference,
           cash_account_id, amount, status, instructions, expires_at)
         VALUES ($1::uuid, $2::uuid, $3::uuid[], 'mock', $4, $5, $6, $7::uuid, $8, 'PENDING', $9::jsonb, $10)`,
        [id, userId, orderIds, paymentMethod, channel, reference, account.id, amount, JSON.stringify(details), expiresAt],
      );
      await manager.query(
        `UPDATE inventory.orders SET payment_status = 'PENDING' WHERE id = ANY($1::uuid[])`,
        [orderIds],
      );

      return {
        id,
        provider: "mock",
        method: method.name,
        method_type: method.type,
        channel_code: channel,
        cash_account_id: account.id,
        account_name: account.account_name,
        bank_name: account.bank_name,
        bank_logo: account.bank_logo,
        reference,
        amount,
        status: "PENDING",
        instructions: details,
        expires_at: expiresAt,
      };
    });
  }

  async getSession(userId: string, sessionId: string) {
    const rows = await this.dataSource.query(
      `SELECT id, provider, payment_method, channel_code, reference, amount, cash_account_id, status, instructions, expires_at
       FROM marketplace.payment_sessions
       WHERE id = $1::uuid AND user_id = $2::uuid
       LIMIT 1`,
      [sessionId, userId],
    );
    const session = rows[0];
    if (!session) throw new ForbiddenException("Sesi pembayaran tidak ditemukan.");

    if (session.status === "PENDING" && new Date(session.expires_at).getTime() <= Date.now()) {
      await this.dataSource.query(
        `UPDATE marketplace.payment_sessions SET status = 'EXPIRED', updated_at = now() WHERE id = $1::uuid AND status = 'PENDING'`,
        [sessionId],
      );
      session.status = "EXPIRED";
    }

    return {
      ...session,
      method: session.payment_method,
      instructions: session.instructions ?? {},
    };
  }

  async getPendingSessionForOrder(userId: string, orderId: string) {
    const eligible = await this.dataSource.query(
      `SELECT 1 FROM inventory.orders
       WHERE id = $1::uuid AND customer_user_id = $2::uuid
         AND UPPER(COALESCE(shipping_status, '')) NOT IN ('QUOTE_PENDING', 'QUOTE_OFFERED')`,
      [orderId, userId],
    );
    if (!eligible.length) return null;
    const rows = await this.dataSource.query(
      `SELECT id FROM marketplace.payment_sessions
       WHERE user_id = $1::uuid AND order_ids @> ARRAY[$2::uuid]
         AND status = 'PENDING' AND expires_at > now()
       ORDER BY created_at DESC LIMIT 1`,
      [userId, orderId],
    );
    if (!rows[0]) return null;
    return this.getSession(userId, rows[0].id);
  }
  async simulatePaid(userId: string, sessionId: string) {
    this.assertMockEnabled();
    const result = await this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT id, order_ids, status, expires_at, amount, cash_account_id, reference
         FROM marketplace.payment_sessions
         WHERE id = $1::uuid AND user_id = $2::uuid AND provider = 'mock'
         FOR UPDATE`,
        [sessionId, userId],
      );
      const session = rows[0];
      if (!session) throw new ForbiddenException("Sesi pembayaran tidak ditemukan.");
      if (session.status === "PAID") return { id: session.id, status: "PAID", orders: [] as any[] };
      if (session.status !== "PENDING" || new Date(session.expires_at).getTime() <= Date.now()) {
        throw new BadRequestException("Sesi pembayaran sudah kedaluwarsa atau tidak dapat diproses.");
      }

      const accountRows = await manager.query(
        `SELECT ca.id, ca.company_id
         FROM finance.cash_accounts ca
         JOIN system.system_company sc ON sc.id = ca.company_id AND sc.is_active = TRUE
         WHERE ca.id = $1::uuid AND ca.tenant_id IS NULL AND ca.is_active = TRUE
         FOR UPDATE OF ca`,
        [session.cash_account_id],
      );
      const account = accountRows[0];
      if (!account) throw new BadRequestException("Rekening penerima pembayaran System tidak tersedia lagi.");

      // Lock the order rows separately. PostgreSQL rejects FOR UPDATE on an
      // aggregate/GROUP BY query, and these locks prevent concurrent payment
      // attempts from changing the order state while this session is posted.
      const orders = await manager.query(
        `SELECT o.id, o.order_number, o.tenant_id, o.unit_uuid, o.total_amount,
                o.marketplace_fee_amount, o.shipping_cost, o.tax_amount, o.payment_status, o.shipping_status
         FROM inventory.orders o
         WHERE o.id = ANY($1::uuid[]) AND o.customer_user_id = $2::uuid
         ORDER BY o.id
         FOR UPDATE OF o`,
        [session.order_ids, userId],
      );
      if (orders.length !== session.order_ids.length) {
        throw new ForbiddenException("Sebagian pesanan tidak ditemukan atau bukan milik akun ini.");
      }
      if (orders.some((order: any) => !["PENDING", "UNPAID"].includes(String(order.payment_status).toUpperCase()))) {
        throw new BadRequestException("Ada pesanan yang sudah dibayar atau tidak lagi menunggu pembayaran.");
      }
      if (orders.some((order: any) => ["QUOTE_PENDING", "QUOTE_OFFERED"].includes(String(order.shipping_status ?? "").toUpperCase()))) {
        throw new BadRequestException("Pembayaran menunggu persetujuan ongkir dari pembeli.");
      }

      const orderItems = await manager.query(
        `SELECT oi.order_id, COALESCE(SUM(oi.total_price), 0)::numeric AS product_subtotal
         FROM inventory.order_items oi
         WHERE oi.order_id = ANY($1::uuid[])
         GROUP BY oi.order_id`,
        [session.order_ids],
      );
      const subtotalByOrder = new Map(
        orderItems.map((item: any) => [String(item.order_id), Number(item.product_subtotal ?? 0)]),
      );
      for (const order of orders) {
        order.product_subtotal = subtotalByOrder.get(String(order.id)) ?? 0;
      }

      const allocationRows = orders.map((order: any) => {
        const tenantId = order.tenant_id ? String(order.tenant_id) : null;
        const unitUuid = order.unit_uuid ? String(order.unit_uuid) : null;
        if (Boolean(tenantId) === Boolean(unitUuid)) {
          throw new BadRequestException(`Kepemilikan pesanan ${order.order_number} tidak valid.`);
        }
        const productSubtotal = Number(order.product_subtotal ?? 0);
        const shippingAmount = Number(order.shipping_cost ?? 0);
        const marketplaceFee = Number(order.marketplace_fee_amount ?? 0);
        const productTax = Number(order.tax_amount ?? 0);
        const sellerPayable = productSubtotal - marketplaceFee + productTax;
        const orderTotal = Number(order.total_amount ?? 0);
        if (productSubtotal < 0 || shippingAmount < 0 || productTax < 0 || marketplaceFee < 0 || sellerPayable < 0) {
          throw new BadRequestException(`Perhitungan dana pesanan ${order.order_number} tidak valid.`);
        }
        if (Math.abs(orderTotal - (productSubtotal + shippingAmount + productTax)) > 0.01) {
          throw new BadRequestException(`Rincian pesanan ${order.order_number} berubah setelah sesi pembayaran dibuat. Buat ulang sesi pembayaran.`);
        }
        return {
          ...order,
          tenant_id: tenantId,
          unit_uuid: unitUuid,
          seller_type: unitUuid ? "COMPANY_UNIT" : "TENANT",
          product_subtotal: productSubtotal,
          shipping_amount: shippingAmount,
          marketplace_fee_amount: marketplaceFee,
          product_tax_amount: productTax,
          seller_payable_amount: sellerPayable,
          courier_payable_amount: shippingAmount,
        };
      });
      const expectedAmount = allocationRows.reduce((sum: number, order: any) => sum + Number(order.total_amount), 0);
      if (Math.abs(expectedAmount - Number(session.amount)) > 0.01) {
        throw new BadRequestException("Nominal sesi pembayaran tidak sama dengan total pesanan.");
      }

      // One locked payment session posts the System receipt and seller/courier
      // entitlements exactly once, in the same database transaction.
      await manager.query(
        `INSERT INTO finance.cash_ledger (
           company_id, account_id, tenant_id, source_type, source_reference,
           source_owner_id, description, amount_in, amount_out, dc_flag,
           currency_code, posting_date, created_at, updated_at
         ) VALUES (
           $1::uuid, $2::uuid, NULL, 'MARKETPLACE_PAYMENT', $3,
           $4::uuid, $5, $6::numeric, 0, 'D', 'IDR', CURRENT_DATE, NOW(), NOW()
         )`,
        [
          account.company_id,
          account.id,
          session.reference,
          userId,
          `Pembayaran marketplace ${allocationRows.map((order: any) => order.order_number).join(", ")}`,
          session.amount,
        ],
      );
      await manager.query(
        `INSERT INTO finance.cash_balance (account_id, balance, company_id, tenant_id, updated_at)
         VALUES ($1::uuid, $2::numeric, $3::uuid, NULL, NOW())
         ON CONFLICT (company_id, account_id) WHERE company_id IS NOT NULL
         DO UPDATE SET balance = finance.cash_balance.balance + EXCLUDED.balance, updated_at = NOW()`,
        [account.id, session.amount, account.company_id],
      );

      for (const order of allocationRows) {
        await manager.query(
          `INSERT INTO marketplace.order_payment_allocations (
             payment_session_id, order_id, system_company_id, seller_type,
             tenant_id, unit_uuid, product_subtotal, shipping_amount,
             marketplace_fee_amount, product_tax_amount, seller_payable_amount,
             courier_payable_amount
           ) VALUES (
             $1::uuid, $2::uuid, $3::uuid, $4, $5::uuid, $6::uuid, $7::numeric,
             $8::numeric, $9::numeric, $10::numeric, $11::numeric, $12::numeric
           )`,
          [
            session.id, order.id, account.company_id, order.seller_type,
            order.tenant_id, order.unit_uuid, order.product_subtotal,
            order.shipping_amount, order.marketplace_fee_amount,
            order.product_tax_amount, order.seller_payable_amount,
            order.courier_payable_amount,
          ],
        );
      }

      await manager.query(
        `UPDATE marketplace.payment_sessions SET status = 'PAID', paid_at = now(), updated_at = now() WHERE id = $1::uuid`,
        [sessionId],
      );
      await manager.query(
        `UPDATE inventory.orders SET payment_status = 'PAID' WHERE id = ANY($1::uuid[]) AND customer_user_id = $2::uuid`,
        [session.order_ids, userId],
      );
      return { id: session.id, status: "PAID", orders: allocationRows };
    });

    if (result.orders.length) {
      const orderNumbers = result.orders.map((order: any) => order.order_number).join(", ");
      await this.notifications.notifyUser(userId, "transaksi", {
        title: "Pembayaran berhasil",
        message: `Pembayaran pesanan ${orderNumbers} berhasil dikonfirmasi.`,
        ref_id: result.id,
        ref_type: "payment_session",
        url: "/profile/orders",
      });

      const contexts = new Map<string, { tenantId: string | null; unitUuid: string | null; orderNumbers: string[] }>();
      for (const order of result.orders) {
        const key = String(order.unit_uuid ?? order.tenant_id ?? "");
        const context: { tenantId: string | null; unitUuid: string | null; orderNumbers: string[] } = contexts.get(key) ?? {
          tenantId: order.tenant_id ?? null,
          unitUuid: order.unit_uuid ?? null,
          orderNumbers: [],
        };
        context.orderNumbers.push(order.order_number);
        contexts.set(key, context);
      }
      await Promise.all([...contexts.values()].map((context) =>
        this.notifications.notifyContextUsers(context.tenantId, context.unitUuid, "transaksi", {
          title: "Pembayaran pesanan diterima",
          message: `Pembayaran untuk pesanan ${context.orderNumbers.join(", ")} berhasil dikonfirmasi.`,
          ref_id: result.id,
          ref_type: "payment_session",
          url: `/dashboard/${context.unitUuid ?? context.tenantId}/pesanan-marketplace`,
          ...(context.tenantId ? { tenant_id: context.tenantId } : {}),
        }, [userId]),
      ));
    }

    return { id: result.id, status: result.status };
  }
}
