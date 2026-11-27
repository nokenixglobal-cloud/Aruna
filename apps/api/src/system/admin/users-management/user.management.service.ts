//===============================================================================
// apps\api\src\system\admin\users-management\user.management.service.ts
//===============================================================================

import {
  Injectable,
  BadRequestException,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

import { TransactionService } from "../../transactions/transaction.service";

import * as argon2 from "argon2";

@Injectable()
export class UserManagementService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,

    private readonly trxService: TransactionService,
  ) {}

  // ====================================================================================
  // 1. STATISTICS USER
  // ====================================================================================
  async getStats() {
    const total = await this.pool.query(
      `SELECT COUNT(*) FROM core.users`,
    );

    const active = await this.pool.query(
      `SELECT COUNT(*) FROM core.users WHERE status_aktif = 1`,
    );

    const pendingSetup = await this.pool.query(
      `SELECT COUNT(*) FROM core.users WHERE status_setup = 'pending'`,
    );

    const awaitingApproval = await this.pool.query(
      `SELECT COUNT(*) FROM core.users WHERE is_approved = false`,
    );

    let companyFormsUsage: any[] = [];

    try {
      const q = await this.pool.query(`
        SELECT
          company_type AS kode,
          COUNT(*)::int AS total
        FROM companies.company
        WHERE company_type IS NOT NULL
          AND company_type <> ''
        GROUP BY company_type
      `);

      companyFormsUsage = q.rows;
    } catch {}

    let businessFieldsUsage: any[] = [];

    try {
      const q = await this.pool.query(`
        SELECT
          bu.kode,
          COUNT(*)::int AS total
        FROM unit.unit_bidang_usaha ubu
        JOIN company.bidang_usaha bu
          ON bu.id = ubu.bidang_id
        GROUP BY bu.kode
      `);

      businessFieldsUsage = q.rows;
    } catch {}

    const totalUnitUsaha = await this.pool
      .query(
        `SELECT COUNT(*) FROM unit.unit_usaha`,
      )
      .then((r) =>
        Number(r.rows[0].count),
      )
      .catch(() => 0);

    const totalDeposit = await this.pool
      .query(`
        SELECT
          COALESCE(
            SUM(deposit_amount),
            0
          ) AS total
        FROM core.users
      `)
      .then((r) =>
        Number(r.rows[0].total),
      )
      .catch(() => 0);

    const totalPayments = await this.pool
      .query(`
        SELECT
          COALESCE(
            SUM(amount),
            0
          ) AS total
        FROM sales.transactions
        WHERE status = 'approved'
      `)
      .then((r) =>
        Number(r.rows[0].total),
      )
      .catch(() => 0);

    const totalTransactions = await this.pool
      .query(`
        SELECT
          COUNT(*) AS total
        FROM sales.transactions
        WHERE status = 'approved'
      `)
      .then((r) =>
        Number(r.rows[0].total),
      )
      .catch(() => 0);

    return {
      total_users: Number(
        total.rows[0].count,
      ),

      active_users: Number(
        active.rows[0].count,
      ),

      pending_setup: Number(
        pendingSetup.rows[0].count,
      ),

      waiting_approval: Number(
        awaitingApproval.rows[0].count,
      ),

      total_unit_usaha:
        totalUnitUsaha,

      total_payments:
        totalPayments,

      total_transactions:
        totalTransactions,

      total_deposit:
        totalDeposit,

      company_forms_usage:
        companyFormsUsage,

      business_fields_usage:
        businessFieldsUsage,

      monthly_users: [],

      monthly_payments: [],
    };
  }

  // ====================================================================================
  // 2. LIST WAITING APPROVAL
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
          MAX(t.created_at)
            FILTER (
              WHERE t.status IN (
                'pending',
                'approved'
              )
            ),
          CASE
            WHEN u.deposit_amount > 0
            THEN u.updated_at
            ELSE NULL
          END
        ) AS tanggal_bayar,

        COUNT(cu.user_id) AS jumlah_unit,

        COALESCE(
          STRING_AGG(
            DISTINCT bu.nama,
            ', '
          ),
          '-'
        ) AS bidang_usaha

      FROM core.users u

      LEFT JOIN companies.company_units cu
        ON cu.company_id = u.company_id

      LEFT JOIN master.user_bidang_usaha_subscription ubus
        ON ubus.user_id = u.id

      LEFT JOIN master.bidang_usaha bu
        ON bu.kode = ubus.bidang_usaha_kode

      LEFT JOIN sales.transactions t
        ON t.user_id = u.id

      WHERE
        u.is_approved = false
        AND u.status_setup IN (
          'waiting_payment',
          'pending',
          'waiting_approval'
        )

      GROUP BY u.id

      ORDER BY u.created_at ASC
    `);

    return q.rows;
  }

  // ====================================================================================
  // 3. ALL USERS
  // ====================================================================================
  async getAllUsers(admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const isSuperAdmin = admin?.isSuperAdmin === true;
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const hasGlobalScope = isSuperAdmin || scopeLevel === "GLOBAL";
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
    const q = await this.pool.query(`
      SELECT
        u.id,
        u.nama,
        u.email,
        u.no_hp,
        u.status_aktif,
        u.created_at,
        COALESCE(user_roles.role, '') AS role,
        COALESCE(primary_address.provinsi_id, up.provinsi_id, u.province_id) AS provinsi_id,
        COALESCE(primary_address.kabupaten_id, up.kabupaten_id) AS kabupaten_id,
        COALESCE(primary_address.kecamatan_id, up.kecamatan_id) AS kecamatan_id,
        COALESCE(primary_address.desa_id, up.desa_id) AS desa_id,
        COALESCE(address_region.kabupaten, profile_region.kabupaten) AS kabupaten,
        COALESCE(address_region.provinsi, profile_region.provinsi) AS provinsi,
        COALESCE(address_region.kecamatan, profile_region.kecamatan) AS kecamatan,
        COALESCE(address_region.desa, profile_region.desa) AS desa,
        COALESCE(address_region.alamat, profile_region.alamat) AS alamat,

        c.company_name AS nama_perusahaan,
        c.company_type AS bentuk_badan_usaha,

        (
          SELECT MAX(t.created_at)
          FROM sales.transactions t
          WHERE t.user_id = u.id
            AND t.status IN (
              'approved',
              'success'
            )
        ) AS tanggal_bayar,

        COALESCE(
          (
            SELECT JSON_AGG(
              JSONB_BUILD_OBJECT(
                'id',
                cu.unit_uuid,

                'nama_unit',
                cu.unit_name,

                'alamat_unit',
                cu.unit_address,

                'bidang_usaha',
                cs.bidang_usaha_id
              )
            )
            FROM companies.company_units cu

            LEFT JOIN companies.company_sectors cs
              ON cs.unit_uuid = cu.unit_uuid

            WHERE cu.company_id = u.company_id
          ),
          '[]'
        ) AS units

      FROM core.users u

      LEFT JOIN LATERAL (
        SELECT STRING_AGG(DISTINCT r.name, ', ' ORDER BY r.name) AS role
        FROM core.user_roles ur
        JOIN core.roles r ON r.id = ur.role_id
        WHERE ur.user_id = u.id
      ) user_roles ON true

      LEFT JOIN core.user_profiles up ON up.user_id = u.id

      LEFT JOIN LATERAL (
        SELECT
          ua.provinsi_id,
          ua.kabupaten_id,
          ua.kecamatan_id,
          ua.desa_id,
          ua.address_line AS alamat
        FROM core.user_addresses ua
        WHERE ua.user_id = u.id
          AND ua.is_active = true
        ORDER BY ua.is_primary DESC, ua.created_at DESC
        LIMIT 1
      ) primary_address ON true

      LEFT JOIN LATERAL (
        SELECT
          p.name AS provinsi,
          k.name AS kabupaten,
          kc.name AS kecamatan,
          d.name AS desa,
          up.address AS alamat
        FROM (SELECT 1) seed
        LEFT JOIN wilayah.provinsi p
          ON p.id = COALESCE(primary_address.provinsi_id, up.provinsi_id, u.province_id)
        LEFT JOIN wilayah.kabupaten k
          ON k.id = COALESCE(primary_address.kabupaten_id, up.kabupaten_id)
        LEFT JOIN wilayah.kecamatan kc
          ON kc.id = COALESCE(primary_address.kecamatan_id, up.kecamatan_id)
        LEFT JOIN wilayah.desa d
          ON d.id = COALESCE(primary_address.desa_id, up.desa_id)
      ) profile_region ON true

      LEFT JOIN LATERAL (
        SELECT
          p.name AS provinsi,
          k.name AS kabupaten,
          kc.name AS kecamatan,
          d.name AS desa,
          primary_address.alamat
        FROM (SELECT 1) seed
        LEFT JOIN wilayah.provinsi p ON p.id = primary_address.provinsi_id
        LEFT JOIN wilayah.kabupaten k ON k.id = primary_address.kabupaten_id
        LEFT JOIN wilayah.kecamatan kc ON kc.id = primary_address.kecamatan_id
        LEFT JOIN wilayah.desa d ON d.id = primary_address.desa_id
      ) address_region ON true

      LEFT JOIN companies.company c
        ON c.id = u.company_id

      WHERE $1::boolean
        OR ($2::text = 'PROVINCE'
          AND COALESCE(primary_address.provinsi_id, up.provinsi_id, u.province_id) = $3::text)
        OR ($2::text = 'KABUPATEN'
          AND COALESCE(primary_address.provinsi_id, up.provinsi_id, u.province_id) = $3::text
          AND COALESCE(primary_address.kabupaten_id, up.kabupaten_id) = $4::text)
      ORDER BY u.created_at DESC
    `, [hasGlobalScope, scopeLevel, provinceId, kabupatenId]);

    return q.rows.map((row) => ({
      ...row,
      can_toggle_status: isSuperAdmin,
    }));
  }

  async getUserKabupatenOptions(admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const hasGlobalScope = admin?.isSuperAdmin === true || scopeLevel === "GLOBAL";
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
    const result = await this.pool.query(
      `SELECT id, name
       FROM wilayah.kabupaten
       WHERE $1::boolean
         OR ($2::text = 'PROVINCE' AND provinsi_id = $3::text)
         OR ($2::text = 'KABUPATEN' AND provinsi_id = $3::text AND id = $4::text)
       ORDER BY name ASC`,
       [hasGlobalScope, scopeLevel, provinceId, kabupatenId],
    );
    return result.rows;
  }

  async toggleUserStatus(id: string, isActive: boolean) {
    const result = await this.pool.query(
      `
      UPDATE core.users
      SET status_aktif = CASE WHEN $2::boolean THEN 1 ELSE 0 END,
          updated_at = NOW()
      WHERE id = $1::uuid
      RETURNING id, status_aktif
      `,
      [id, isActive],
    );

    if (!result.rows[0]) {
      throw new BadRequestException("User tidak ditemukan.");
    }

    return result.rows[0];
  }

  // ====================================================================================
  // 4. ALL UNIT USAHA
  // ====================================================================================
  async getAllUnitUsaha() {
    const q = await this.pool.query(`
      SELECT
        cu.unit_uuid AS id,
        cu.unit_name AS nama_unit,
        cu.unit_address AS alamat_unit,
        cu.unit_logo,
        cu.user_id,

        c.company_type_kode
          || ' '
          || c.company_name AS nama_perusahaan,

        COALESCE(
          STRING_AGG(
            DISTINCT bu.nama,
            ', '
          ),
          '-'
        ) AS bidang_usaha,

        CASE
          WHEN u.is_approved = false
            THEN 'Menunggu Approval'

          WHEN u.status_aktif = 1
            THEN 'Aktif'

          ELSE 'Non Aktif'
        END AS status

      FROM companies.company_units cu

      LEFT JOIN core.users u
        ON u.id = cu.user_id

      LEFT JOIN companies.company c
        ON c.id = cu.company_id

      LEFT JOIN companies.company_sectors cs
        ON cs.unit_uuid = cu.unit_uuid

      LEFT JOIN master.bidang_usaha bu
        ON bu.id = cs.bidang_usaha_id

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
  // 5. DETAIL USER
  // ====================================================================================
  async getFullUserDetail(
    id: string,
    admin?: {
      isSuperAdmin?: boolean;
      admin_scope_level?: string;
      admin_province_id?: string | null;
      admin_kabupaten_id?: string | null;
    },
  ) {
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const hasGlobalScope = admin?.isSuperAdmin === true || scopeLevel === "GLOBAL";
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
    let user: any;
    let company: any = null;
    let units: any[] = [];
    let transactions: any[] = [];
    let approval: any = null;

    // ================= USER =================

    const userQ =
      await this.pool.query(
        `
        SELECT
          u.id,
          u.nama,
          u.email,
          u.no_hp,
          u.status_aktif,
          u.deposit_amount,
          u.has_paid,
          u.is_approved,
          u.va_number,
          u.va_bank,
          u.company_id,
          u.tenant_id,
          u.status_setup,
          u.created_at,
          u.updated_at,
          COALESCE(NULLIF(BTRIM(p.full_name), ''), u.nama) AS full_name,
          COALESCE(NULLIF(BTRIM(p.phone), ''), u.no_hp) AS phone,
          COALESCE(NULLIF(BTRIM(p.address), ''), primary_address.address_line) AS address,
          p.avatar_url,
          COALESCE(primary_address.provinsi_id, p.provinsi_id, u.province_id) AS provinsi_id,
          p.kabupaten_id,
          p.kecamatan_id,
          p.desa_id,
          p.tempat_lahir,
          TO_CHAR(p.tanggal_lahir, 'YYYY-MM-DD') AS tanggal_lahir,
          p.nik,
          p.npwp,
          province.name AS provinsi_name,
          regency.name AS kabupaten_name,
          district.name AS kecamatan_name,
          village.name AS desa_name
        FROM core.users u
        LEFT JOIN core.user_profiles p ON p.user_id = u.id
        LEFT JOIN LATERAL (
          SELECT address_line, provinsi_id, kabupaten_id
          FROM core.user_addresses
          WHERE user_id = u.id AND is_active = true
          ORDER BY is_primary DESC, created_at DESC
          LIMIT 1
        ) primary_address ON true
        LEFT JOIN wilayah.provinsi province ON province.id = COALESCE(primary_address.provinsi_id, p.provinsi_id, u.province_id)
        LEFT JOIN wilayah.kabupaten regency ON regency.id = COALESCE(primary_address.kabupaten_id, p.kabupaten_id)
        LEFT JOIN wilayah.kecamatan district ON district.id = p.kecamatan_id
        LEFT JOIN wilayah.desa village ON village.id = p.desa_id
        WHERE u.id = $1::uuid
          AND (
            $2::boolean
            OR ($3::text = 'PROVINCE'
              AND COALESCE(primary_address.provinsi_id, p.provinsi_id, u.province_id) = $4::text)
            OR ($3::text = 'KABUPATEN'
              AND COALESCE(primary_address.provinsi_id, p.provinsi_id, u.province_id) = $4::text
              AND COALESCE(primary_address.kabupaten_id, p.kabupaten_id) = $5::text)
          )
        LIMIT 1
        `,
        [id, hasGlobalScope, scopeLevel, provinceId, kabupatenId],
      );

    if (!userQ.rows[0]) {
      console.error(
        "USER NOT FOUND:",
        id,
      );

      return null;
    }

    user = userQ.rows[0];

    // ================= APPROVAL =================

    try {
      const approvalQ =
        await this.pool.query(
          `
          SELECT
            id,
            status,
            created_at,
            approved_at,
            approved_by
          FROM system.approvals
          WHERE requested_by = $1
            AND entity_type = 'company'
          ORDER BY created_at DESC
          LIMIT 1
          `,
          [id],
        );

      approval =
        approvalQ.rows[0] || null;
    } catch (e) {
      console.error(
        "APPROVAL QUERY ERROR:",
        e,
      );
    }

    // ================= COMPANY =================

    if (user.company_id) {
      try {
        const companyQ =
          await this.pool.query(
            `
            SELECT *
            FROM companies.company
            WHERE id = $1
            LIMIT 1
            `,
            [user.company_id],
          );

        company =
          companyQ.rows[0] || null;
      } catch (e) {
        console.error(
          "COMPANY QUERY ERROR:",
          e,
        );
      }
    }

    // ================= UNITS =================

    if (user.company_id) {
      try {
        const unitsQ =
          await this.pool.query(
            `
            SELECT
              cu.unit_uuid,
              cu.unit_name,
              cu.unit_address,
              cu.unit_logo,

              COALESCE(
                JSON_AGG(
                  JSONB_BUILD_OBJECT(
                    'sector_id',
                    cs.bidang_usaha_id,

                    'sector_name',
                    bs.nama
                  )
                )
                FILTER (
                  WHERE cs.bidang_usaha_id IS NOT NULL
                ),
                '[]'
              ) AS bidang_usaha

            FROM companies.company_units cu

            LEFT JOIN companies.company_sectors cs
              ON cs.unit_uuid = cu.unit_uuid

            LEFT JOIN master.bidang_usaha bs
              ON bs.id = cs.bidang_usaha_id

            WHERE cu.company_id = $1

            GROUP BY
              cu.unit_uuid,
              cu.unit_name,
              cu.unit_address,
              cu.unit_logo

            ORDER BY cu.created_at DESC
            `,
            [user.company_id],
          );

        units =
          unitsQ.rows || [];
      } catch (e) {
        console.error(
          "UNITS QUERY ERROR:",
          e,
        );
      }
    }

    // ================= TRANSACTIONS =================

    try {
      transactions =
        await this.trxService.getByUser(
          id,
        );
    } catch (e) {
      console.error(
        "TRANSACTION QUERY ERROR:",
        e,
      );
    }

    // ================= ORGANIZER =================

    let organizer: any = null;

    try {
      const organizerQ =
        await this.pool.query(
          `
          SELECT
            status,
            created_at
          FROM system.approvals
          WHERE entity_type = 'organizer'
            AND entity_id = $1
          ORDER BY created_at DESC
          LIMIT 1
          `,
          [id],
        );

      if (
        organizerQ.rows.length > 0
      ) {
        organizer = {
          status:
            organizerQ.rows[0].status,

          bidang_usaha:
            "EVENT_ORGANIZER",

          created_at:
            organizerQ.rows[0]
              .created_at,
        };
      }
    } catch (e) {
      console.error(
        "ORGANIZER QUERY ERROR:",
        e,
      );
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
  async getUserTransactions(
    userId: string,
  ) {
    return this.trxService.getByUser(
      userId,
    );
  }

  // ====================================================================================
  // 7. COMPANY BY USER
  // ====================================================================================
  async getCompanyByUser(
    id: string,
  ) {
    const q =
      await this.pool.query(
        `
        SELECT *
        FROM public.companies
        WHERE user_id = $1::uuid
        LIMIT 1
        `,
        [id],
      );

    return q.rows[0] || null;
  }

  // ====================================================================================
  // 8. APPROVE USER
  // ====================================================================================
  async approveUser(
    id: string,
    adminId: string,
  ) {
    const u =
      await this.pool.query(
        `
        SELECT
          id,
          deposit_amount
        FROM core.users
        WHERE id = $1::uuid
        LIMIT 1
        `,
        [id],
      );

    const user = u.rows[0];

    if (!user) {
      throw new BadRequestException(
        "User tidak ditemukan.",
      );
    }

    const c =
      await this.pool.query(
        `
        SELECT
          company_id AS id
        FROM core.users
        WHERE id = $1::uuid
        LIMIT 1
        `,
        [id],
      );

    const company = c.rows[0];

    if (
      !company ||
      !company.id
    ) {
      throw new BadRequestException(
        "Company belum dibuat user.",
      );
    }

    const t =
      await this.pool.query(
        `
        INSERT INTO core.tenants(
          id,
          created_at,
          updated_at
        )
        VALUES(
          gen_random_uuid(),
          NOW(),
          NOW()
        )
        RETURNING id
        `,
      );

    const tenantId =
      t.rows[0].id;

    await this.pool.query(
      `
      UPDATE companies.company
      SET
        tenant_id = $1,
        updated_at = NOW()
      WHERE id = $2
      `,
      [
        tenantId,
        company.id,
      ],
    );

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
      [
        tenantId,
        company.id,
      ],
    );

    await this.pool.query(
      `
      UPDATE core.users
      SET
        tenant_id = $1::uuid,
        company_id = $2::uuid,
        is_approved = true,
        status_aktif = 1,
        updated_at = NOW()
      WHERE id = $3::uuid
      `,
      [
        tenantId,
        company.id,
        id,
      ],
    );

    const amount =
      Number(
        user.deposit_amount || 0,
      );

    if (amount > 0) {
      await this.trxService.createTransaction(
        {
          user_id: id,
          tenant_id: tenantId,
          type: "deposit",
          amount,
          status: "success",
          description:
            "Approval deposit tahunan",
          admin_id: adminId,
        },
      );
    }

    await this.pool.query(
      `
      UPDATE core.users
      SET
        status_setup = 'approved',
        updated_at = NOW()
      WHERE id = $1::uuid
      `,
      [id],
    );

    return {
      success: true,
      tenant_id: tenantId,
    };
  }

  // ====================================================================================
  // 9. REJECT USER
  // ====================================================================================
  async rejectUser(
    id: string,
  ) {
    await this.pool.query(
      `
      UPDATE core.users
      SET
        is_approved = false,
        status_aktif = 0,
        status_setup = 'rejected',
        updated_at = NOW()
      WHERE id = $1::uuid
      `,
      [id],
    );

    return {
      message: "User rejected",
    };
  }

  // ====================================================================================
  // 10. ADMIN MANAGEMENT
  //
  // ADMIN SEKARANG MENGGUNAKAN:
  // core.users
  // core.user_roles
  // core.roles
  //
  // ROLE:
  // SYSTEM_ADMIN
  // ====================================================================================

  // ----------------------------------------------------
  // LIST SYSTEM ADMIN
  // ----------------------------------------------------
  async getAdmins() {
    const q =
      await this.pool.query(
        `
        SELECT
          u.id,
          u.nama,
          u.email,
          u.status_aktif,
          u.is_admin,
          u.created_at,

          r.name AS role

        FROM core.users u

        INNER JOIN core.user_roles ur
          ON ur.user_id = u.id

        INNER JOIN core.roles r
          ON r.id = ur.role_id

        WHERE r.name = 'SYSTEM_ADMIN'

        ORDER BY u.created_at DESC
        `,
      );

    return q.rows;
  }

  // ----------------------------------------------------
  // ADD SYSTEM ADMIN
  // ----------------------------------------------------
  async addAdmin(
    body: any,
    _adminId?: string,
  ) {
    const {
      email,
      nama,
      password,
    } = body;

    if (!email) {
      throw new BadRequestException(
        "Email wajib diisi",
      );
    }

    if (!password) {
      throw new BadRequestException(
        "Password wajib diisi",
      );
    }

    if (!nama) {
      throw new BadRequestException(
        "Nama admin wajib diisi",
      );
    }

    // -----------------------------------------------
    // CEK EMAIL
    // -----------------------------------------------

    const existing =
      await this.pool.query(
        `
        SELECT id
        FROM core.users
        WHERE LOWER(email) = LOWER($1)
        LIMIT 1
        `,
        [email],
      );

    if (
      existing.rows.length > 0
    ) {
      throw new BadRequestException(
        "Email sudah digunakan",
      );
    }

    // -----------------------------------------------
    // CEK ROLE SYSTEM_ADMIN
    // -----------------------------------------------

    const roleQ =
      await this.pool.query(
        `
        SELECT id
        FROM core.roles
        WHERE name = 'SYSTEM_ADMIN'
        LIMIT 1
        `,
      );

    if (
      roleQ.rows.length === 0
    ) {
      throw new BadRequestException(
        "Role SYSTEM_ADMIN belum tersedia di core.roles",
      );
    }

    const roleId =
      roleQ.rows[0].id;

    // -----------------------------------------------
    // HASH PASSWORD
    // -----------------------------------------------

    const passwordHash =
      await argon2.hash(password);

    // -----------------------------------------------
    // TRANSACTION
    // -----------------------------------------------

    const client =
      await this.pool.connect();

    try {
      await client.query(
        "BEGIN",
      );

      // ---------------------------------------------
      // INSERT CORE USER
      // ---------------------------------------------

      const userQ =
        await client.query(
          `
          INSERT INTO core.users (
            nama,
            email,
            password_hash,
            role,
            status_setup,
            status_aktif,
            is_admin,
            is_approved,
            first_login
          )
          VALUES (
            $1,
            $2,
            $3,
            'SYSTEM_ADMIN',
            'approved',
            1,
            true,
            true,
            true
          )
          RETURNING
            id,
            nama,
            email,
            role,
            status_aktif,
            is_admin,
            is_approved,
            created_at
          `,
          [
            nama,
            email,
            passwordHash,
          ],
        );

      const user =
        userQ.rows[0];

      // ---------------------------------------------
      // ASSIGN ROLE SYSTEM_ADMIN
      // ---------------------------------------------

      await client.query(
        `
        INSERT INTO core.user_roles (
          user_id,
          role_id
        )
        VALUES (
          $1,
          $2
        )
        `,
        [
          user.id,
          roleId,
        ],
      );

      await client.query(
        "COMMIT",
      );

      return {
        ...user,
        role: "SYSTEM_ADMIN",
      };
    } catch (error) {
      await client.query(
        "ROLLBACK",
      );

      throw error;
    } finally {
      client.release();
    }
  }

  // ----------------------------------------------------
  // DELETE SYSTEM ADMIN
  // ----------------------------------------------------
  async deleteAdmin(
    id: string,
    _adminId?: string,
  ) {
    const client =
      await this.pool.connect();

    try {
      await client.query(
        "BEGIN",
      );

      // ---------------------------------------------
      // Pastikan user adalah SYSTEM_ADMIN
      // ---------------------------------------------

      const adminQ =
        await client.query(
          `
          SELECT u.id
          FROM core.users u

          INNER JOIN core.user_roles ur
            ON ur.user_id = u.id

          INNER JOIN core.roles r
            ON r.id = ur.role_id

          WHERE u.id = $1::uuid
            AND r.name = 'SYSTEM_ADMIN'

          LIMIT 1
          `,
          [id],
        );

      if (
        adminQ.rows.length === 0
      ) {
        throw new BadRequestException(
          "SYSTEM_ADMIN tidak ditemukan",
        );
      }

      // ---------------------------------------------
      // HAPUS ROLE
      // ---------------------------------------------

      await client.query(
        `
        DELETE FROM core.user_roles
        WHERE user_id = $1::uuid
        `,
        [id],
      );

      // ---------------------------------------------
      // HAPUS USER
      // ---------------------------------------------

      await client.query(
        `
        DELETE FROM core.users
        WHERE id = $1::uuid
        `,
        [id],
      );

      await client.query(
        "COMMIT",
      );

      return {
        message:
          "System Admin berhasil dihapus",
      };
    } catch (error) {
      await client.query(
        "ROLLBACK",
      );

      throw error;
    } finally {
      client.release();
    }
  }

  // ----------------------------------------------------
  // RESET PASSWORD SYSTEM ADMIN
  // ----------------------------------------------------
  async resetPassword(
    id: string,
    _adminId?: string,
  ) {
    // Password sementara.
    // Sebaiknya nanti diganti dengan generator
    // password random.
    const tempPassword =
      "Admin123!";

    const hash =
      await argon2.hash(
        tempPassword,
      );

    const q =
      await this.pool.query(
        `
        UPDATE core.users u
        SET
          password_hash = $1,
          first_login = true,
          updated_at = NOW()

        FROM core.user_roles ur
        INNER JOIN core.roles r
          ON r.id = ur.role_id

        WHERE u.id = $2::uuid
          AND ur.user_id = u.id
          AND r.name = 'SYSTEM_ADMIN'

        RETURNING
          u.id,
          u.email,
          u.nama
        `,
        [
          hash,
          id,
        ],
      );

    if (
      q.rows.length === 0
    ) {
      throw new BadRequestException(
        "SYSTEM_ADMIN tidak ditemukan",
      );
    }

    return {
      message:
        "Password SYSTEM_ADMIN berhasil direset",

      newPassword:
        tempPassword,
    };
  }
}
