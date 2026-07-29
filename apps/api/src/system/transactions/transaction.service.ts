//==================================================================
// D:\aruna\apps\api\src\system\transactions\transaction.service.ts
//==================================================================

import { BadRequestException, Injectable } from "@nestjs/common";
import { Pool, PoolClient } from "pg";

// =========================================================
// STRONG TYPES (ENUM-LIKE)
// =========================================================
export const TRX_TYPE = {
  DEPOSIT: "deposit",
  SUBSCRIPTION: "subscription",
  TOPUP: "topup",
  WITHDRAW: "withdraw",
} as const;

export const TRX_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  SUCCESS: "success",
  FAILED: "failed",
  CANCELLED: "cancelled",
} as const;

export type TransactionType = typeof TRX_TYPE[keyof typeof TRX_TYPE];
export type TransactionStatus = typeof TRX_STATUS[keyof typeof TRX_STATUS];

interface CreateTrxDTO {
  user_id: string;
  tenant_id?: string | null;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  description?: string;
  admin_id?: string | null;
  external_ref?: string | null;
}

@Injectable()
export class TransactionService {
  private readonly pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // =========================================================
  // CREATE TRANSACTION (ATOMIC & VERIFIED)
  // =========================================================
  async createTransaction(data: CreateTrxDTO) {
    this.validateCreate(data);

    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      const q = await client.query(
        `
        INSERT INTO sales.transactions
          (user_id, tenant_id, type, amount, status, description,
           admin_id, external_ref, created_at, updated_at)
        VALUES
          ($1,$2,$3,$4,$5,$6,$7,$8,NOW(),NOW())
        RETURNING *
        `,
        [
          data.user_id,
          data.tenant_id ?? null,
          data.type,
          data.amount,
          data.status,
          data.description ?? null,
          data.admin_id ?? null,
          data.external_ref ?? null,
        ]
      );

      await client.query("COMMIT");
      return q.rows[0];
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  // =========================================================
  // CREATE PENDING PAYMENT (WAJIB UNTUK ALUR APPROVAL)
  // =========================================================
  async createPendingPayment(user_id: string, amount: number) {
    if (!user_id) throw new BadRequestException("user_id wajib");
    if (isNaN(amount) || amount <= 0)
      throw new BadRequestException("amount tidak valid");

    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      const q = await client.query(
        `
        INSERT INTO sales.transactions
          (user_id, type, amount, status, description,
           admin_id, external_ref, created_at, updated_at)
        VALUES
          ($1,'deposit',$2,'pending','Menunggu verifikasi admin',NULL,NULL,NOW(),NOW())
        RETURNING *
        `,
        [user_id, amount]
      );

      await client.query("COMMIT");
      return q.rows[0];
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  // =========================================================
  // LIST ALL — pagination & filter
  // =========================================================
  async listAll({
    page = 1,
    limit = 20,
    status,
    type,
    user_id,
  }: {
    page?: number;
    limit?: number;
    status?: TransactionStatus;
    type?: TransactionType;
    user_id?: string;
  }) {
    const offset = (page - 1) * limit;
    const params: any[] = [];
    const where: string[] = [];

    if (status) {
      where.push(`status = $${params.length + 1}`);
      params.push(status);
    }
    if (type) {
      where.push(`type = $${params.length + 1}`);
      params.push(type);
    }
    if (user_id) {
      where.push(`user_id = $${params.length + 1}::uuid`);
      params.push(user_id);
    }

    const q = await this.pool.query(
      `
      SELECT *
      FROM sales.transactions
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset}
      `,
      params
    );

    return q.rows;
  }

  // =========================================================
  // UPDATE STATUS (ADMIN)
  // =========================================================
  async updateStatus(id: string, status: TransactionStatus) {
    if (!Object.values(TRX_STATUS).includes(status))
      throw new BadRequestException("status tidak valid");

    const q = await this.pool.query(
      `
      UPDATE sales.transactions
      SET status=$2, updated_at=NOW()
      WHERE id=$1::uuid
      RETURNING *
      `,
      [id, status]
    );

    return q.rows[0] ?? null;
  }

  // =========================================================
  // GET BY USER — standar
  // =========================================================
  async getByUser(user_id: string) {
    const q = await this.pool.query(
      `
      SELECT *
      FROM sales.transactions
      WHERE user_id=$1::uuid
      ORDER BY created_at DESC
      `,
      [user_id]
    );
    return q.rows;
  }

  // =========================================================
  // GET LATEST
  // =========================================================
  async getLatestByUser(user_id: string) {
    const q = await this.pool.query(
      `
      SELECT *
      FROM sales.transactions
      WHERE user_id = $1::uuid
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [user_id]
    );

    return q.rows[0] || null;
  }

  // =========================================================
  // UPSERT EXTERNAL (payment gateway)
  // =========================================================
  async upsertExternal(external_ref: string, status: TransactionStatus) {
    if (!Object.values(TRX_STATUS).includes(status))
      throw new BadRequestException("status tidak valid");

    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      const q = await client.query(
        `
        UPDATE sales.transactions
        SET status=$2, updated_at=NOW()
        WHERE external_ref=$1
        RETURNING *
        `,
        [external_ref, status]
      );

      await client.query("COMMIT");
      return q.rows[0];
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  // =========================================================
  // VALIDASI INTERNAL
  // =========================================================
  private validateCreate(data: CreateTrxDTO) {
    if (!Object.values(TRX_TYPE).includes(data.type))
      throw new BadRequestException("type tidak valid");

    if (!Object.values(TRX_STATUS).includes(data.status))
      throw new BadRequestException("status tidak valid");

    if (!data.user_id) throw new BadRequestException("user_id wajib");
    if (isNaN(data.amount) || data.amount <= 0)
      throw new BadRequestException("amount tidak valid");
  }
}
