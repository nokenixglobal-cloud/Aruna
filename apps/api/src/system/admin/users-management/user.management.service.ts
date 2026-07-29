//===============================================================================
// D:\aruna\apps\api\src\system\admin\users-management\user.management.service.ts
//===============================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { Pool } from "pg";
import { TransactionService } from "../../transactions/transaction.service";
import * as argon2 from "argon2";

@Injectable()
export class UserManagementService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  constructor(private readonly trxService: TransactionService) {}

  // ====================================================================================
  // 1. STATISTICS USER
  // ====================================================================================
  async getStats() {
    const total = await this.pool.query(`SELECT COUNT(*) FROM core.users`);
    const active = await this.pool.query(`SELECT COUNT(*) FROM core.users WHERE status_aktif = 1`);
    const pendingSetup = await this.pool.query(`SELECT COUNT(*) FROM core.users WHERE status_setup = 'pending'`);
    const awaitingApproval = await this.pool.query(`SELECT COUNT(*) FROM core.users WHERE is_approved = false`);

    let companyFormsUsage = [];
    try {
      const q = await this.pool.query(`
        SELECT company_type AS kode, COUNT(*)::int AS total
        FROM companies.company
        WHERE company_type IS NOT NULL AND company_type <> ''
        GROUP BY company_type
      `);
      companyFormsUsage = q.rows;
    } catch {}

    let businessFieldsUsage = [];
    try {
      const q = await this.pool.query(`
        SELECT bu.kode, COUNT(*)::int AS total
        FROM unit.unit_bidang_usaha ubu
        JOIN company.bidang_usaha bu ON bu.id = ubu.bidang_id
        GROUP BY bu.kode
      `);
      businessFieldsUsage = q.rows;
    } catch {}

    const totalUnitUsaha = await this.pool
      .query(`SELECT COUNT(*) FROM unit.unit_usaha`)
      .then(r => Number(r.rows[0].count))
      .catch(() => 0);

    const totalDeposit = await this.pool
      .query(`SELECT COALESCE(SUM(deposit_amount),0) AS total FROM core.users`)
      .then(r => Number(r.rows[0].total))
      .catch(() => 0);

    const totalPayments = await this.pool
      .query(`SELECT COALESCE(SUM(amount),0) AS total FROM sales.transactions WHERE status = 'approved'`)
      .then(r => Number(r.rows[0].total))
      .catch(() => 0);

    const totalTransactions = await this.pool
      .query(`SELECT COUNT(*) AS total FROM sales.transactions WHERE status = 'approved'`)
      .then(r => Number(r.rows[0].total))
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

      company_forms_usage: companyFormsUsage,
      business_fields_usage: businessFieldsUsage,
      monthly_users: [],
      monthly_payments: [],
    };
  }

  // ====================================================================================
  // 2. LIST WAITING APPROVAL — user sudah daftar / bayar tapi belum approve
  // ====================================================================================
  async getWaitingApprovals() {
    const q = await this.pool.query(`
      SELECT
        u.id,
        u.nama,
        u.email,
        u.deposit_amount,
        u.status_setup,
        u.created_at AS tanggal_daftar,

        COALESCE(
          MAX(t.created_at) FILTER (WHERE t.status IN ('pending','approved')),
          CASE WHEN u.deposit_amount > 0 THEN u.updated_at ELSE NULL END
        ) AS tanggal_bayar,

        COUNT(cu.user_id) AS jumlah_unit,
        COALESCE(string_agg(DISTINCT bu.nama, ', '), '-') AS bidang_usaha

      FROM core.users u

      LEFT JOIN companies.company_units cu
        ON cu.company_id = u.company_id

      LEFT JOIN operations.user_bidang_usaha_subscription ubus
        ON ubus.user_id = u.id

      LEFT JOIN operations.bidang_usaha bu
        ON bu.kode = ubus.bidang_usaha_kode

      LEFT JOIN sales.transactions t
        ON t.user_id = u.id

      WHERE u.is_approved = false
        AND u.status_setup IN ('waiting_payment','pending','waiting_approval')

      GROUP BY u.id
      ORDER BY u.created_at ASC
    `);

    return q.rows;
  }

// ====================================================================================
// 3. ALL USERS — FINAL (PAKAI STRUKTUR DB YANG BENAR)
// ====================================================================================
async getAllUsers() {
  const q = await this.pool.query(`
    SELECT
      u.id,
      u.nama,
      u.email,
      u.no_hp,
      u.created_at                    AS tanggal_daftar,

      -- role
      r.name                          AS role,

      -- company
      c.company_name                  AS nama_perusahaan,
      c.company_type                  AS bentuk_badan_usaha,

      -- legalities
      cl.nib                          AS nib,
      ct.npwp                         AS npwp,

      -- tanggal bayar
      (
        SELECT MAX(t.created_at)
        FROM sales.transactions t
        WHERE t.user_id = u.id
          AND t.status IN ('approved','success')
      )                               AS tanggal_bayar,

      -- units
      COALESCE((
        SELECT JSON_AGG(
          JSONB_BUILD_OBJECT(
            'id', cu.unit_uuid,
            'nama_unit', cu.unit_name,
            'alamat_unit', cu.unit_address,
            'bidang_usaha', cs.sector_uuid
          )
        )
        FROM companies.company_units cu
        LEFT JOIN companies.company_sectors cs
          ON cs.unit_uuid = cu.unit_uuid
        WHERE cu.company_id = u.company_id
      ), '[]') AS units

    FROM core.users u
    LEFT JOIN core.user_roles ur
      ON ur.user_id = u.id
    LEFT JOIN core.roles r
      ON r.id = ur.role_id
    LEFT JOIN companies.company c
      ON c.id = u.company_id
    LEFT JOIN companies.company_legalities cl
      ON cl.company_id = c.id
    LEFT JOIN companies.company_tax ct
      ON ct.company_id = c.id

    ORDER BY u.created_at DESC
  `);

  return q.rows;
}


  // ====================================================================================
  // 4. ALL UNIT USAHA (FINAL — SESUAI DB)
  // ====================================================================================
  async getAllUnitUsaha() {
    const q = await this.pool.query(`
      SELECT
        cu.unit_uuid                AS id,
        cu.unit_name                AS nama_unit,
        cu.unit_address             AS alamat_unit,
        cu.unit_logo,
        cu.user_id,

        c.company_type_kode || ' ' || c.company_name AS nama_perusahaan,

        COALESCE(
          STRING_AGG(DISTINCT bu.nama, ', '),
          '-'
        ) AS bidang_usaha,

        CASE
          WHEN u.is_approved = false THEN 'Menunggu Approval'
          WHEN u.status_aktif = 1 THEN 'Aktif'
          ELSE 'Non Aktif'
        END AS status

      FROM companies.company_units cu
      LEFT JOIN core.users u
        ON u.id = cu.user_id
      LEFT JOIN companies.company c
        ON c.id = cu.company_id
      LEFT JOIN companies.company_sectors cs
        ON cs.unit_uuid = cu.unit_uuid
      LEFT JOIN operations.bidang_usaha bu
        ON bu.kode::text = cs.sector_uuid::text

      GROUP BY
        cu.unit_uuid,
        cu.unit_name,
        cu.unit_address,
        cu.unit_logo,
        cu.user_id,
        c.company_type_kode,
        c.company_name,
        u.is_approved,
        u.status_aktif

      ORDER BY cu.created_at DESC
    `);


    return q.rows;
  }

// ====================================================================================
// 5. DETAIL USER (FINAL FIXED VERSION)
// ====================================================================================
async getFullUserDetail(id: string) {
  let user: any;
  let company: any = null;
  let units: any[] = [];
  let transactions: any[] = [];
  let approval: any = null;

  // ================= USER =================
  const userQ = await this.pool.query(
    `
    SELECT
      id,
      nama,
      email,
      no_hp,
      deposit_amount,
      has_paid,
      is_approved,
      va_number,
      va_bank,
      company_id,
      tenant_id,
      status_setup,
      created_at,
      updated_at
    FROM core.users
    WHERE id = $1
    LIMIT 1
    `,
    [id]
  );

  if (!userQ.rows[0]) {
    console.error("USER NOT FOUND:", id);
    return null;
  }

  user = userQ.rows[0];

  // ================= APPROVAL =================
  try {
    const approvalQ = await this.pool.query(
      `
      SELECT id, status, created_at, approved_at, approved_by
      FROM system.approvals
      WHERE requested_by = $1
        AND entity_type = 'company'
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [id]
    );
    approval = approvalQ.rows[0] || null;
  } catch (e) {
    console.error("APPROVAL QUERY ERROR:", e);
  }

  // ================= COMPANY =================
  if (user.company_id) {
    try {
      const companyQ = await this.pool.query(
        `
        SELECT *
        FROM companies.company
        WHERE id = $1
        LIMIT 1
        `,
        [user.company_id]
      );
      company = companyQ.rows[0] || null;
    } catch (e) {
      console.error("COMPANY QUERY ERROR:", e);
    }
  }

  // ================= UNITS =================
  if (user.company_id) {
    try {
      const unitsQ = await this.pool.query(
        `
        SELECT
          cu.unit_uuid,
          cu.unit_name,
          cu.unit_address,
          cu.unit_logo,
          COALESCE(
            JSON_AGG(
              JSONB_BUILD_OBJECT(
                'sector_uuid', cs.sector_uuid,
                'sector_name', bs.nama
              )
            ) FILTER (WHERE cs.sector_uuid IS NOT NULL),
            '[]'
          ) AS bidang_usaha
        FROM companies.company_units cu
        LEFT JOIN companies.company_sectors cs
          ON cs.unit_uuid = cu.unit_uuid
        LEFT JOIN operations.bidang_usaha bs
          ON bs.kode::text = cs.sector_uuid::text
        WHERE cu.company_id = $1
        GROUP BY cu.unit_uuid, cu.unit_name, cu.unit_address, cu.unit_logo
        ORDER BY cu.created_at DESC
        `,
        [user.company_id]
      );


      units = unitsQ.rows || [];
    } catch (e) {
      console.error("UNITS QUERY ERROR:", e);
    }
  }

  // ================= TRANSACTIONS =================
  try {
    transactions = await this.trxService.getByUser(id);
  } catch (e) {
    console.error("TRANSACTION QUERY ERROR:", e);
  }
  
  // ================= ORGANIZER APPROVAL =================
  let organizer: any = null;

  try {
    const organizerQ = await this.pool.query(
      `
      SELECT status, created_at
      FROM system.approvals
      WHERE entity_type = 'organizer'
        AND entity_id = $1
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [id]
    );

    if (organizerQ.rows.length > 0) {
      organizer = {
        status: organizerQ.rows[0].status,
        bidang_usaha: "EVENT_ORGANIZER",
        created_at: organizerQ.rows[0].created_at,
      };
    }
  } catch (e) {
    console.error("ORGANIZER QUERY ERROR:", e);
  }

  return {
    user,
    company,
    units,
    transactions,
    approval,
    organizer,
  };
}

  // ====================================================================================
  // 6. USER TRANSACTIONS
  // ====================================================================================
  async getUserTransactions(userId: string) {
    return this.trxService.getByUser(userId);
  }

  // ====================================================================================
  // 7. COMPANY BY USER
  // ====================================================================================
  async getCompanyByUser(id: string) {
    const q = await this.pool.query(
      `SELECT * FROM public.companies WHERE user_id = $1::uuid LIMIT 1`,
      [id]
    );
    return q.rows[0] || null;
  }

  // ====================================================================================
  // 8. APPROVE USER — INI BAGIAN PALING KRITIS
  // ====================================================================================
  async approveUser(id: string, adminId: string) {
    // --------------------------------------------------
    // Step 1: Ambil user
    // --------------------------------------------------
    const u = await this.pool.query(
      `SELECT id, deposit_amount FROM core.users WHERE id=$1::uuid LIMIT 1`,
      [id]
    );
    const user = u.rows[0];
    if (!user) throw new BadRequestException("User tidak ditemukan.");

    // --------------------------------------------------
    // Step 2: Pastikan Company sudah dibuat user
    // --------------------------------------------------
    const c = await this.pool.query(
      `SELECT company_id AS id FROM core.users WHERE id=$1::uuid LIMIT 1`,
      [id]
    );
    const company = c.rows[0];
    if (!company) throw new BadRequestException("Company belum dibuat user.");

    // --------------------------------------------------
    // Step 3: Buat tenant
    // --------------------------------------------------
    const t = await this.pool.query(
      `INSERT INTO core.tenants(id,created_at,updated_at)
       VALUES(gen_random_uuid(),NOW(),NOW()) RETURNING id`
    );
    const tenantId = t.rows[0].id;

    // --------------------------------------------------
    // Step 4: Masukkan Company ke tenant
    // --------------------------------------------------
    await this.pool.query(
      `UPDATE companies.company SET tenant_id=$1, updated_at=NOW() WHERE id=$2`,
      [tenantId, company.id]
    );

    // --------------------------------------------------
    // Step 4.5: Sinkronisasi data tenant dari data company
    // --------------------------------------------------

    await this.pool.query(
      `
      UPDATE core.tenants AS t
      SET 
        nama = c.company_name,
        alamat = c.company_address,
        telepon = c.no_telp,
        logo_url = c.company_logo,
        updated_at = NOW()
      FROM companies.company AS c
      WHERE t.id = $1
        AND c.id = $2
      `,
      [tenantId, company.id]
    );

    // --------------------------------------------------
    // Step 5: Update user TANPA ubah status_setup
    // --------------------------------------------------
    await this.pool.query(
      `UPDATE core.users
      SET tenant_id    = $1::uuid,
          company_id   = $2::uuid,
          is_approved  = true,
          status_aktif = 1,
          updated_at   = NOW()
      WHERE id = $3::uuid`,
      [tenantId, company.id, id]
    );

    // --------------------------------------------------
    // Step 6: Buat transaksi deposit bila ada
    // --------------------------------------------------
    const amount = Number(user.deposit_amount || 0);
    if (amount > 0) {
      await this.trxService.createTransaction({
        user_id: id,
        tenant_id: tenantId,
        type: "deposit",
        amount,
        status: "success",
        description: "Approval deposit tahunan",
        admin_id: adminId,
      });
    }

    // --------------------------------------------------
    // Step 7 (FINAL): Baru ubah status_setup menjadi 'welcome'
    // --------------------------------------------------
    await this.pool.query(
      `UPDATE core.users
       SET status_setup='approved',
           updated_at=NOW()
       WHERE id=$1::uuid`,
      [id]
    );

    return { success: true, tenant_id: tenantId };
  }
 
  // ====================================================================================
  // 9. REJECT USER
  // ====================================================================================
  async rejectUser(id: string) {
    await this.pool.query(
      `UPDATE core.users
       SET is_approved=false,
           status_aktif=0,
           status_setup='rejected',
           updated_at=NOW()
       WHERE id=$1::uuid`,
      [id]
    );
    return { message: "User rejected" };
  }

  // ====================================================================================
  // 10. ADMIN MANAGEMENT
  // ====================================================================================
  async getAdmins() {
    const q = await this.pool.query(`
      SELECT id, email, nama, role, status, created_at
      FROM public.admins
      ORDER BY created_at DESC
    `);
    return q.rows;
  }

  async addAdmin(body: any, _adminId?: string) {
    const { email, nama, password, role } = body;
    if (!email || !password) throw new BadRequestException("Email & password wajib diisi");

    const hash = await argon2.hash(password);

    await this.pool.query(
      `INSERT INTO public.admins(email,nama,password_hash,role,status,created_at)
       VALUES($1,$2,$3,$4,'active',NOW())`,
      [email, nama || "-", hash, role || "admin"]
    );

    return { message: "Admin berhasil ditambahkan" };
  }

  async deleteAdmin(id: number, _adminId?: string) {
    await this.pool.query(`DELETE FROM public.admins WHERE id=$1`, [id]);
    return { message: "Admin dihapus" };
  }

  async resetPassword(id: number, _adminId?: string) {
    const temp = "Admin123!";
    const hash = await argon2.hash(temp);

    await this.pool.query(
      `UPDATE public.admins
       SET password_hash=$1,
           updated_at=NOW()
       WHERE id=$2`,
      [hash, id]
    );

    return { message: "Password reset", newPassword: temp };
  }
}
