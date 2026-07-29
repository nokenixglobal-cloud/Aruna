//==================================================================
// D:\aruna\apps\api\src\system\billing\payments\payments.service.ts
//==================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { Pool } from "pg";
import { PaymentStatus } from "./enums/payment-status.enum";

@Injectable()
export class PaymentsService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // =====================================================
  // CREATE PAYMENT (SETELAH SETUP-AWAL)
  // =====================================================
  async createPayment(userId: string, payload: any) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      // ambil invoice aktif
      const invoice = await client.query(
        `
        SELECT id, amount
        FROM system.system_invoices
        WHERE user_id = $1
        AND status = 'unpaid'
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [userId]
      );

      if (!invoice.rows.length) {
        throw new BadRequestException("Invoice tidak ditemukan");
      }

      const { id: invoiceId, amount } = invoice.rows[0];

      // ambil akun system (BANK / QRIS)
      const account = await client.query(
        `
        SELECT id
        FROM system.system_accounts
        WHERE account_type = $1
        AND is_active = true
        LIMIT 1
        `,
        [payload.method]
      );

      if (!account.rows.length) {
        throw new BadRequestException("Akun system tidak tersedia");
      }

      const systemAccountId = account.rows[0].id;

      // simpan transaksi
      const trx = await client.query(
        `
        INSERT INTO system.system_transactions (
          user_id,
          invoice_id,
          system_account_id,
          amount,
          payment_method,
          status,
          created_at
        )
        VALUES ($1,$2,$3,$4,$5,$6,NOW())
        RETURNING id
        `,
        [
          userId,
          invoiceId,
          systemAccountId,
          amount,
          payload.method,
          PaymentStatus.UNPAID,
        ]
      );

      await client.query("COMMIT");

      return {
        payment_id: trx.rows[0].id,
        amount,
        method: payload.method,
        status: PaymentStatus.UNPAID,
      };
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  // =====================================================
  // CONFIRM PAYMENT (CALLBACK / MANUAL)
  // =====================================================
  async confirmPayment(userId: string, paymentId: string) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      await client.query(
        `
        UPDATE system.system_transactions
        SET status = 'paid', paid_at = NOW()
        WHERE id = $1 AND user_id = $2
        `,
        [paymentId, userId]
      );

      await client.query(
        `
        UPDATE system.system_invoices
        SET status = 'paid'
        WHERE id = (
          SELECT invoice_id
          FROM system.system_transactions
          WHERE id = $1
        )
        `,
        [paymentId]
      );

      await client.query(
        `
        UPDATE core.users
        SET has_paid = true, status_setup = 'waiting_approval'
        WHERE id = $1
        `,
        [userId]
      );

      await client.query(
        `
        UPDATE system.system_subscriptions
        SET status = 'active'
        WHERE user_id = $1
        `,
        [userId]
      );

      await client.query("COMMIT");

      return { success: true };
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }
}
