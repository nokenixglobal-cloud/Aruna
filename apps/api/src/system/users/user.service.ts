//===================================================
// D:\aruna\apps\api\src\system\users\user.service.ts
//===================================================

import {
  Injectable,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { Pool } from "pg";
import * as argon2 from "argon2";
import { TransactionService } from "../transactions/transaction.service";

export interface AdminUser {
  id: string;
  nama?: string;
  email: string;
  no_hp: string | null;
  units: any[];
  va_number?: string | null;
  va_bank?: string | null;
  role: string;
  has_paid: boolean;
  is_approved: boolean;
  deposit_amount?: number;
  last_payment_at?: string | null;
  next_due_date?: string | null;
}

@Injectable()
export class UserService {
  constructor(
    private readonly trxService: TransactionService, // <= transaksi pindah
  ) {}

  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // ==================================================
  // UTIL
  // ==================================================
  private isUuid(s: any) {
    return (
      typeof s === "string" &&
      /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
        s
      )
    );
  }

  // ======================================================
  // 1. STATISTICS USER (no change)
  // ======================================================
  async getStats() {
    const total = await this.pool.query(`SELECT COUNT(*) FROM core.users`);
    const active = await this.pool.query(
      `SELECT COUNT(*) FROM core.users WHERE status_aktif = 1`
    );
    const pendingSetup = await this.pool.query(
      `SELECT COUNT(*) FROM core.users WHERE status_setup = 'pending'`
    );
    const awaitingApproval = await this.pool.query(
      `SELECT COUNT(*) FROM core.users WHERE is_approved = false`
    );

    const totalUnitUsaha = await this.pool
      .query(`SELECT COUNT(*) FROM unit.unit_usaha`)
      .then((r) => Number(r.rows[0].count))
      .catch(() => 0);

    const totalDeposit = await this.pool
      .query(`SELECT COALESCE(SUM(deposit_amount),0) AS total FROM core.users`)
      .then((r) => Number(r.rows[0].total))
      .catch(() => 0);

    const totalPayments = await this.pool
      .query(
        `
      SELECT COALESCE(SUM(amount),0) AS total
      FROM sales.transactions
      WHERE status = 'approved'
    `
      )
      .then((r) => Number(r.rows[0].total))
      .catch(() => 0);

    const totalTransactions = await this.pool
      .query(
        `
      SELECT COUNT(*) AS total
      FROM sales.transactions
      WHERE status = 'approved'
    `
      )
      .then((r) => Number(r.rows[0].total))
      .catch(() => 0);

    return {
      total_users: Number(total.rows[0].count),
      active_users: Number(active.rows[0].count),
      pending_setup: Number(pendingSetup.rows[0].count),
      waiting_approval: Number(awaitingApproval.rows[0].count),
      total_unit_usaha: totalUnitUsaha,
      total_payments: totalPayments,
      total_transactions: totalTransactions,
      total_deposit: totalDeposit,
      company_forms_usage: [],
      business_fields_usage: [],
      monthly_users: [],
      monthly_payments: [],
    };
  }

  // ==================================================
  // PENTING: SAVE PENDING PAYMENT (USER ACTION)
  // ==================================================
  async confirmPayment(userId: string): Promise<{ message: string }> {
    if (!this.isUuid(userId)) {
      throw new BadRequestException("Invalid user id format");
    }

    // ambil deposit user
    const uq = await this.pool.query(
      `SELECT deposit_amount FROM core.users WHERE id=$1::uuid LIMIT 1`,
      [userId]
    );

    const deposit = Number(uq.rows[0]?.deposit_amount || 0);
    if (deposit <= 0) {
      throw new BadRequestException("Deposit belum di-set");
    }

    // ====== INSERT TRANSAKSI STATUS PENDING =======
    await this.trxService.createPendingPayment(userId, deposit);

    // ====== UPDATE USER STATUS =======
    await this.pool.query(
      `
      UPDATE core.users
      SET
        has_paid = true,
        status_setup = 'waiting_approval',
        status_bayar = 'waiting_verification',
        updated_at = NOW()
      WHERE id=$1::uuid
      `,
      [userId]
    );

    return { message: "Pembayaran tercatat. Menunggu verifikasi admin." };
  }

  // ==================================================
  // LIST USER (ADMIN) — unchanged
  // ==================================================
  async getAllUsers(): Promise<AdminUser[]> {
    const q = await this.pool.query(`
      SELECT
        u.id::text AS id,
        u.company_id,
        u.email,
        u.nama,
        u.no_hp,
        u.role,
        u.has_paid,
        u.is_approved,
        u.deposit_amount,
        u.last_payment_at,
        u.next_due_date,
        u.va_number,
        u.va_bank
      FROM core.users u
      WHERE u.role IN ('user', 'owner')
      ORDER BY u.created_at DESC
    `);

    return q.rows.map((u: any) => ({
      id: u.id,
      nama: u.nama,
      email: u.email,
      no_hp: u.no_hp,
      role: u.role,
      has_paid: !!u.has_paid,
      is_approved: !!u.is_approved,
      deposit_amount: u.deposit_amount ?? 0,
      units: [],
      va_number: u.va_number,
      va_bank: u.va_bank,
      last_payment_at: u.last_payment_at,
      next_due_date: u.next_due_date,
    }));
  }

  // ==================================================
  // TRANSAKSI USER — sekarang via service
  // ==================================================
  async getUserTransactions(id: string) {
    if (!this.isUuid(id)) {
      throw new BadRequestException("Invalid id format");
    }
    return this.trxService.getByUser(id);
  }

  // ==================================================
  // DETAIL USER — unchanged
  // ==================================================
  async getFullUserDetail(id: string) {
    if (!this.isUuid(id)) {
      throw new BadRequestException("Invalid user id format");
    }

    const q = await this.pool.query(
      `
      SELECT
        id::text AS id,
        nama,
        email,
        no_hp,
        role,
        status_setup,
        has_paid,
        is_approved,
        status_aktif,
        deposit_amount,
        va_number,
        va_bank,
        created_at,
        updated_at
      FROM core.users
      WHERE id = $1::uuid
      LIMIT 1
      `,
      [id]
    );

    const user = q.rows[0];
    if (!user) return null;

    const trx = await this.trxService.getByUser(id);

    return {
      ...user,
      transactions: trx,
    };
  }

  // ==================================================
  // ADMIN CRUD — unchanged
  // ==================================================
  async addAdmin(body: any, currentUser: any) {
    if (currentUser.role !== "super_admin") {
      throw new ForbiddenException("Hanya super admin boleh menambah admin");
    }

    const { nama, email, password, role } = body;
    if (!email || !password) {
      throw new BadRequestException("Email & password wajib diisi");
    }

    const cek = await this.pool.query(
      `SELECT id FROM public.admins WHERE email = $1 LIMIT 1`,
      [email]
    );
    if (cek.rows.length > 0) {
      throw new BadRequestException("Email admin sudah terpakai");
    }

    const hash = await argon2.hash(password);

    await this.pool.query(
      `
      INSERT INTO public.admins (nama, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      `,
      [nama || null, email, hash, role || "admin"]
    );

    return { success: true };
  }

  // ======================================================
  // UPDATE USER PHOTO (called from upload.controller.ts)
  // ======================================================
  async updateUserPhoto(userId: string, filename: string) {
    if (!this.isUuid(userId)) {
      throw new BadRequestException("Invalid user id format");
    }

    await this.pool.query(
      `
      UPDATE core.users
      SET photo = $1,
          updated_at = NOW()
      WHERE id = $2::uuid
      `,
      [filename, userId]
    );

    return { success: true, filename };
  }
}
