// =============================================================
// D:\aruna\apps\api\src\system\admin\core\admin.core.service.ts
// =============================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { Pool } from "pg";
import * as argon2 from "argon2";

@Injectable()
export class AdminCoreService {
  private db = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // =====================================================================
  // 1. STATS (FINAL — SCHEMA AWARE & STABIL)
  // =====================================================================
  async getStats() {
    const totalUsers = await this.db.query(
      `SELECT COUNT(*) FROM core.users`
    );

    const waiting = await this.db.query(
      `SELECT COUNT(*) FROM core.users WHERE is_approved = false`
    );

    const active = await this.db.query(
      `SELECT COUNT(*) FROM core.users WHERE status_aktif = 1`
    );

    const units = await this.db.query(
      `SELECT COUNT(*) FROM companies.company_units`
    );

    const payments = await this.db.query(
      `SELECT COALESCE(SUM(deposit_amount),0) AS total FROM core.users`
    );

    const totalAset = await this.db.query(
      `SELECT COUNT(*) FROM assets.company_assets`
    );

    const totalTrans = await this.db.query(
      `SELECT COUNT(*) FROM sales.transactions`
    );

    const companyForms = await this.db.query(`
      SELECT
        company_type AS kode,
        COUNT(*) AS total
      FROM companies.company
      GROUP BY company_type
    `);

    const businessFields = await this.db.query(`
      SELECT
        cs.sector_uuid AS kode,
        COUNT(DISTINCT cs.unit_uuid) AS total
      FROM companies.company_sectors cs
      GROUP BY cs.sector_uuid
      ORDER BY total DESC
    `);

    return {
      total_users: Number(totalUsers.rows[0].count),
      waiting_approval: Number(waiting.rows[0].count),
      active_users: Number(active.rows[0].count),
      total_unit_usaha: Number(units.rows[0].count),
      total_payments: Number(payments.rows[0].total),
      total_aset: Number(totalAset.rows[0].count),
      total_transactions: Number(totalTrans.rows[0].count),
      companyForms: companyForms.rows || [],
      businessFields: businessFields.rows || [],
    };
  }

  // =====================================================================
  // 2. GET USERS
  // =====================================================================
  async getUsers() {
    const q = await this.db.query(`
      SELECT 
        u.id,
        u.nama,
        u.email,
        u.no_hp,
        u.role,
        u.status_aktif,
        u.is_approved,
        u.deposit_amount,
        u.va_number,
        u.va_bank,
        u.has_paid,
        u.status_setup,

        (
          SELECT (t.created_at + INTERVAL '1 year')
          FROM sales.transactions t
          WHERE t.user_id = u.id
          ORDER BY t.created_at DESC
          LIMIT 1
        ) AS next_due_date,

        COALESCE(
          JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
            'id', cu.unit_uuid,
            'name', cu.unit_uuid,
            'alamat', NULL
            )
          ) FILTER (WHERE cu.unit_uuid IS NOT NULL),
          '[]'
        ) AS units

      FROM core.users u
      LEFT JOIN companies.company_units cu
        ON cu.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);

    return q.rows;
  }

  // =====================================================================
  // 3. WAITING APPROVALS (FINAL — FIXED SESUAI DB)
  // =====================================================================
  async getWaitingApprovals() {
    const q = await this.db.query(`
      SELECT
        u.id,
        u.nama,
        u.email,
        u.no_hp,
        u.deposit_amount,
        u.status_setup,
        u.has_paid,
        u.is_approved,
        u.created_at AS tanggal_daftar,
        u.updated_at AS tanggal_bayar,

        COUNT(DISTINCT cu.unit_uuid) AS jumlah_unit,

        COALESCE(
          STRING_AGG(DISTINCT bu.nama, ', '),
          'Belum ditentukan'
        ) AS bidang_usaha

      FROM core.users u
      LEFT JOIN companies.company c
        ON c.id = u.company_id
      LEFT JOIN companies.company_units cu
        ON cu.company_id = c.id
      LEFT JOIN companies.company_sectors cs
        ON cs.unit_uuid = cu.unit_uuid
      LEFT JOIN operations.bidang_usaha bu
        ON bu.sector_uuid = cs.sector_uuid

      WHERE
        u.is_approved = false
        AND u.status_setup = 'waiting_approval'

      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);

    return q.rows;
  }

  // =====================================================================
  // 4. DETAIL USER
  // =====================================================================
  async getUserDetail(id: string) {
    const q = await this.db.query(
      `SELECT * FROM core.users WHERE id = $1::uuid`,
      [id]
    );
    return q.rows[0];
  }

  // =====================================================================
  // 5. DETAIL USER FULL
  // =====================================================================
  async getUserDetailFull(id: string) {
    const userQ = await this.db.query(
      `
      SELECT 
        id, nama, email, no_hp, deposit_amount,
        va_number, va_bank, status_setup, has_paid, is_approved
      FROM core.users
      WHERE id = $1::uuid
      `,
      [id]
    );

    const user = userQ.rows[0];
    if (!user) return null;

    const companyQ = await this.db.query(
      `SELECT * FROM companies.company WHERE user_id = $1::uuid`,
      [id]
    );

    const unitQ = await this.db.query(
      `
      SELECT 
        cu.unit_uuid,
        cu.nama_unit,
        cu.alamat_unit,
        cu.logo_unit,
        COALESCE(
          ARRAY_AGG(cs.sector_name) FILTER (WHERE cs.sector_name IS NOT NULL),
          '{}'
        ) AS bidang_usaha
      FROM companies.company_units cu
      LEFT JOIN companies.company_sectors cs
        ON cs.unit_uuid = cu.unit_uuid
      WHERE cu.user_id = $1::uuid
      GROUP BY cu.unit_uuid
      `,
      [id]
    );

    const txQ = await this.db.query(
      `SELECT * FROM sales.transactions WHERE user_id = $1::uuid ORDER BY created_at DESC`,
      [id]
    );

    return {
      ...user,
      company: companyQ.rows[0] || null,
      units: unitQ.rows || [],
      transactions: txQ.rows || [],
    };
  }

  // =====================================================================
  // 6. APPROVE USER (FIXED)
  // =====================================================================
  async approveUser(userId: string) {
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");

      // 1. ambil user
      const userQ = await client.query(
        `SELECT id, company_id FROM core.users WHERE id = $1::uuid`,
        [userId]
      );
      const user = userQ.rows[0];
      if (!user || !user.company_id) {
        throw new BadRequestException("Company user tidak ditemukan");
      }

      // 2. approve + set role
      await client.query(
        `
        UPDATE core.users
        SET
          is_approved = true,
          role = 'owner'
        WHERE id = $1::uuid
        `,
        [userId]
      );

      // 3. set owner company
      await client.query(
        `
        UPDATE companies.company
        SET owner_user_id = $1::uuid
        WHERE id = $2::uuid
        `,
        [userId, user.company_id]
      );

      await client.query("COMMIT");
      return { message: "User approved & owner assigned" };
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  // =====================================================================
  // 7. DELETE USER
  // =====================================================================
  async deleteUser(id: string) {
    await this.db.query(
      `DELETE FROM core.users WHERE id = $1::uuid`,
      [id]
    );
    return { message: "User deleted" };
  }

  // =====================================================================
  // 8. LIST UNIT USAHA (FINAL — AMAN, TANPA ASUMSI KOLOM)
  // =====================================================================
  async getUnits() {
    const q = await this.db.query(`
      SELECT
        cu.unit_uuid AS id,
        cu.unit_name AS nama_unit,
        cu.unit_address AS alamat_unit,
        cu.unit_logo AS logo_unit,

        /* ================= NAMA COMPANY + BENTUK USAHA ================= */
        TRIM(CONCAT(c.company_type_kode, '. ', c.company_name)) AS nama_perusahaan,

        /* ================= BIDANG USAHA RESMI ================= */
        COALESCE((
          SELECT STRING_AGG(bu.nama, ', ')
          FROM companies.company_sectors cs
          LEFT JOIN operations.bidang_usaha bu
            ON bu.sector_uuid = cs.sector_uuid
          WHERE cs.unit_uuid = cu.unit_uuid
        ), '-') AS bidang_usaha,

        /* ================= STATUS ================= */
        CASE
          WHEN u.is_approved = false THEN 'Menunggu Approval'
          ELSE 'Aktif'
        END AS status

      FROM companies.company_units cu
      LEFT JOIN companies.company c ON c.id = cu.company_id
      LEFT JOIN core.users u ON u.id = cu.user_id

      ORDER BY cu.created_at DESC
    `);

    return q.rows;
  }

  // ======================================================
  // LIST TENANT COMPANY (GLOBAL ADMIN)
  // ======================================================
  async getTenantCompanies() {
    const q = await this.db.query(`
      SELECT
        c.id,

        /* ================= NAMA PERUSAHAAN ================= */
        TRIM(CONCAT(c.company_type, ' ', c.company_name)) AS nama_perusahaan,

        /* ================= ALAMAT PERUSAHAAN ================= */
        c.company_address AS alamat_perusahaan,

        /* ================= JUMLAH UNIT ================= */
        COUNT(DISTINCT cu.unit_uuid) AS jumlah_unit,

        /* ================= BIDANG USAHA ================= */
        COALESCE((
          SELECT STRING_AGG(DISTINCT bu.nama, ', ')
          FROM companies.company_units u2
          JOIN companies.company_sectors cs ON cs.unit_uuid = u2.unit_uuid
          LEFT JOIN operations.bidang_usaha bu ON bu.sector_uuid = cs.sector_uuid
          WHERE u2.company_id = c.id
        ), '-') AS bidang_usaha,

        /* ================= STATUS ================= */
        CASE
          WHEN u.is_approved = false THEN 'Menunggu Approval'
          WHEN u.status_aktif = 0 THEN 'Tidak Aktif'
          ELSE 'Aktif'
        END AS status

      FROM companies.company c
      LEFT JOIN companies.company_units cu ON cu.company_id = c.id
      LEFT JOIN core.users u ON u.id = c.user_id

      GROUP BY c.id, c.company_type, c.company_name, c.company_address, u.is_approved, u.status_aktif
      ORDER BY c.created_at DESC
    `);

    return q.rows;
  }

  // =====================================================================
  // 9. DETAIL UNIT USAHA
  // =====================================================================
  async getUnitDetail(unitUuid: string) {
    const q = await this.db.query(
      `
      SELECT 
        cu.*,
        COALESCE(
          ARRAY(
            SELECT cs.sector_name
            FROM companies.company_sectors cs
            WHERE cs.unit_uuid = cu.unit_uuid
          ),
          '{}'
        ) AS bidang_usaha
      FROM companies.company_units cu
      WHERE cu.unit_uuid = $1::uuid
      `,
      [unitUuid]
    );

    return q.rows[0];
  }

  // =====================================================================
  // 10. LIST ADMIN (DISABLE — TABLE TIDAK ADA)
  // =====================================================================
  async getAdmins() {
    const q = await this.db.query(`
      SELECT 
        u.id,
        u.email,
        COALESCE(p.full_name, '-') AS nama,
        r.name AS role
      FROM core.users u
      JOIN core.user_roles ur ON ur.user_id = u.id
      JOIN core.roles r ON r.id = ur.role_id
      LEFT JOIN core.user_profiles p ON p.user_id = u.id
      WHERE r.name IN ('SUPER_ADMIN','ADMIN')
      ORDER BY u.created_at DESC
    `);

    return q.rows;
  }

  // =====================================================================
  // 11. ADD ADMIN
  // =====================================================================
  async addAdmin(data: any) {
    const { nama, email, password, role } = data;

    const exist = await this.db.query(
      `SELECT id FROM public.admins WHERE email = $1`,
      [email]
    );
    if (exist.rows.length > 0) {
      throw new BadRequestException("Email sudah digunakan admin lain");
    }

    const passwordHash = await argon2.hash(password);

    const q = await this.db.query(
      `
      INSERT INTO public.admins (nama, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, nama, email, role
      `,
      [nama, email, passwordHash, role || "admin"]
    );

    return q.rows[0];
  }

  // =====================================================================
  // 12. DELETE ADMIN
  // =====================================================================
  async deleteAdmin(id: string) {
    await this.db.query(
      `DELETE FROM public.admins WHERE id = $1`,
      [id]
    );
    return { message: "Admin deleted" };
  }

  // =====================================================================
  // 14. UNIT USAHA TABLE (ADMIN)
  // =====================================================================
  async getUnitUsahaTable() {
    return this.getUnits();
  }
}
