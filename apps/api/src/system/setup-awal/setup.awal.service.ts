// ==============================================================
// D:\aruna\apps\api\src\system\setup-awal\setup.awal.service.ts
// ==============================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { Pool, PoolClient } from "pg";
import { UploadService } from "../../upload/company-logo/upload.service";

@Injectable()
export class SetupAwalService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  constructor(private readonly uploadService: UploadService) {}

  // ============================================================
  // START SETUP
  // ============================================================
  async startSetup(userId: string) {
    await this.pool.query(
      `
      UPDATE core.users
      SET status_setup = 'draft', updated_at = NOW()
      WHERE id = $1::uuid
      `,
      [userId]
    );
  }

  // ============================================================
  // SUBMIT SETUP
  // ============================================================
  async submitSetup(userId: string, body: any, files: any) {
    const client = await this.pool.connect();
    try {
      await this.setSearchPath(client);
      await client.query("BEGIN");

      // 🔒 LOCK USER ROW (hindari race)
      const userRes = await client.query(
        `SELECT * FROM core.users WHERE id = $1::uuid FOR UPDATE`,
        [userId]
      );
      const user = userRes.rows[0];
      if (!user) throw new BadRequestException("User tidak ditemukan");
      if (user.status_setup === "waiting_approval" || user.status_setup === "completed") {
        throw new BadRequestException("Setup sudah dikunci");
      }

      // ================= PARSE =================
      let { company, unit_usaha, pricing } = body;
      if (typeof company === "string") company = JSON.parse(company);
      if (typeof unit_usaha === "string") unit_usaha = JSON.parse(unit_usaha);
      if (typeof pricing === "string") pricing = JSON.parse(pricing);

      if (!company?.nama_perusahaan)
        throw new BadRequestException("Nama perusahaan wajib");
      if (!unit_usaha || typeof unit_usaha !== "object")
        throw new BadRequestException("Unit usaha wajib");

      const total = Number(pricing?.total || 0);

      // ================= LOGO =================
      let companyLogo: string | null = null;
      if (files?.company_logo?.[0]) {
        companyLogo = await this.uploadService.saveCompanyLogo(
          userId,
          files.company_logo[0]
        );
      }

      // ================= CEK SUDAH PUNYA COMPANY =================
      if (user.company_id)
        throw new BadRequestException("User sudah memiliki company");

      // ================= COMPANY =================
      const companyId = (
        await client.query(
          `
          INSERT INTO companies.company (
            id, company_name, company_type_kode,
            company_address, no_telp, company_logo,
            created_at, updated_at
          )
          VALUES (
            gen_random_uuid(), $1,$2,$3,$4,$5,NOW(),NOW()
          )
          RETURNING id
          `,
          [
            company.nama_perusahaan,
            company.bentuk_usaha || "PT",
            company.alamat || null,
            null,
            companyLogo,
          ]
        )
      ).rows[0].id;

      // ================= LEGALITIES =================
      if (company.npwp) {
        await client.query(
          `
          INSERT INTO companies.company_legalities
          (company_id, nama, nomor, created_at, updated_at)
          VALUES ($1,'NPWP',$2,NOW(),NOW())
          `,
          [companyId, company.npwp]
        );
      }

      if (company.nib) {
        await client.query(
          `
          INSERT INTO companies.company_legalities
          (company_id, nama, nomor, created_at, updated_at)
          VALUES ($1,'NIB',$2,NOW(),NOW())
          `,
          [companyId, company.nib]
        );
      }
      // ================= TENANT =================
      const slug = await this.generateUniqueSlug(
        client,
        company.nama_perusahaan
      );

      const tenantId = (
        await client.query(
          `
          INSERT INTO core.tenants
          (id,nama,alamat,telepon,logo_url,slug,is_active,created_at,updated_at)
          VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,true,NOW(),NOW())
          RETURNING id
          `,
          [
            company.nama_perusahaan,
            company.alamat || null,
            null,
            companyLogo,
            slug,
          ]
        )
      ).rows[0].id;

      // ================= LINK USER =================
      await client.query(
        `
        UPDATE core.users SET
          company_id=$2,
          tenant_id=$3,
          deposit_amount=$4,
          status_setup='waiting_payment',
          updated_at=NOW()
        WHERE id=$1::uuid
        `,
        [userId, companyId, tenantId, total]
      );

      // ================= UNITS =================
      for (const sector_uuid of Object.keys(unit_usaha)) {
        for (const u of unit_usaha[sector_uuid] || []) {
          if (!u.nama_unit)
            throw new BadRequestException("Nama unit wajib");

          const unitUuid = (
            await client.query(
              `
              INSERT INTO companies.company_units
              (unit_uuid, company_id, unit_name, unit_address, bidang_usaha_id, created_at, updated_at)
              VALUES (gen_random_uuid(),$1,$2,$3,$4,NOW(),NOW())
              RETURNING unit_uuid
              `,
              [companyId, u.nama_unit, u.alamat_unit || null, sector_uuid]
            )
          ).rows[0].unit_uuid;

          await client.query(
            `INSERT INTO companies.unit_users (unit_uuid,user_id)
             VALUES ($1,$2) ON CONFLICT DO NOTHING`,
            [unitUuid, userId]
          );

          await client.query(
            `INSERT INTO companies.company_sectors (unit_uuid,sector_uuid)
             VALUES ($1,$2) ON CONFLICT DO NOTHING`,
            [unitUuid, sector_uuid]
          );
        }
      }

      // ================= INVOICE (ANTI DOUBLE SAFE) =================
      const existingInvoice = await client.query(
        `SELECT 1 FROM system.system_invoices WHERE user_id=$1`,
        [userId]
      );

      if (existingInvoice.rowCount === 0) {
        await client.query(
          `
          INSERT INTO system.system_invoices
          (invoice_no,user_id,company_id,amount,status,created_at)
          VALUES ($1,$2,$3,$4,'unpaid',NOW())
          `,
          [`INV-${Date.now()}`, userId, companyId, total]
        );
      }

      // ================= SUBSCRIPTION (ANTI DOUBLE SAFE) =================
      const existingSub = await client.query(
        `SELECT 1 FROM system.system_subscriptions WHERE user_id=$1`,
        [userId]
      );

      if (existingSub.rowCount === 0) {
        await client.query(
          `
          INSERT INTO system.system_subscriptions
          (user_id,company_id,status,created_at)
          VALUES ($1,$2,'pending',NOW())
          `,
          [userId, companyId]
        );
      }

      await client.query("COMMIT");
      return { success: true, message: "Menunggu pembayaran" };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
  
  // ============================================================
  // SUBMIT ORGANIZER SETUP (EO FLOW)
  // ============================================================
  async submitOrganizerSetup(userId: string, body: any) {
    const client = await this.pool.connect();
    try {
      await this.setSearchPath(client);
      await client.query("BEGIN");

      // --------------------------------------//
      // 🔒 CEK USER PUNYA ROLE YANG DIIZINKAN
      // --------------------------------------//
      const roleCheck = await client.query(
        `SELECT 1 FROM core.user_roles ur
        JOIN core.roles r ON r.id = ur.role_id
        WHERE ur.user_id = $1
        AND r.name IN ('BUYER','SELLER','OWNER')`,
        [userId]
      );

      if (roleCheck.rowCount === 0) {
        throw new BadRequestException("User tidak memiliki izin daftar organizer");
      }

      // --------------------------------------//
      // 🔒 CEK SUDAH PERNAH DAFTAR ORGANIZER
      // --------------------------------------//
      const existingEO = await client.query(
        `SELECT 1 FROM system.approvals
        WHERE entity_type = 'organizer'
        AND entity_id = $1
        AND status IN ('pending','approved')`,
        [userId]
      );

      if (existingEO.rowCount > 0) {
        throw new BadRequestException("Pendaftaran Organizer sudah ada");
      }

      // --------------------------------------//
      // 📝 SIMPAN APPROVAL EO
      // --------------------------------------//
      await client.query(
        `
        INSERT INTO system.approvals
        (entity_type, entity_id, status, requested_by, created_at)
        VALUES ('organizer', $1, 'pending', $2, NOW())
        `,
        [userId, userId]
      );

      // --------------------------------------//
      // 🔄 UPDATE USER (EO tidak ubah status_setup company)
      // --------------------------------------//
      await client.query(
        `
        UPDATE core.users
        SET is_approved = false,
            updated_at = NOW()
        WHERE id = $1::uuid
        `,
        [userId]
      );

      await client.query("COMMIT");
      return { success: true };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================
  // CONFIRM PAYMENT
  // ============================================================
  async confirmPayment(userId: string) {
    const client = await this.pool.connect();
    try {
      await this.setSearchPath(client);
      await client.query("BEGIN");

      const user = (
        await client.query(
          `SELECT * FROM core.users WHERE id=$1::uuid FOR UPDATE`,
          [userId]
        )
      ).rows[0];

      if (user.has_paid) return { success: true };

      await client.query(
        `
        INSERT INTO system.system_transactions
        (system_account_id,amount,status,created_at)
        SELECT id,$1,'paid',NOW()
        FROM system.system_accounts
        WHERE is_active=true
        LIMIT 1
        `,
        [user.deposit_amount]
      );

      await client.query(
        `
        INSERT INTO system.approvals
        (entity_type,entity_id,company_id,status,requested_by,created_at)
        VALUES ('company',$1,$1,'pending',$2,NOW())
        ON CONFLICT DO NOTHING
        `,
        [user.company_id, userId]
      );

      await client.query(
        `UPDATE core.users
        SET has_paid = true,
            status_setup = 'waiting_approval',
            is_approved = false,     -- ⬅️ TAMBAH INI
            updated_at = NOW()
        WHERE id = $1::uuid`,
        [userId]
      );

      await client.query(
        `UPDATE system.system_invoices SET status='paid' WHERE user_id=$1`,
        [userId]
      );

      await client.query(
        `UPDATE system.system_subscriptions SET status='active' WHERE user_id=$1`,
        [userId]
      );

      await client.query("COMMIT");
      return { success: true };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

    // ============================================================
    // VA INFO
    // ============================================================
    async getVAInfo(userId: string) {
      const res = await this.pool.query(
        `SELECT deposit_amount FROM core.users WHERE id = $1::uuid`,
        [userId]
      );
      return { total: Number(res.rows[0]?.deposit_amount || 0) };
    }

    // ============================================================
    // PRICING LIST
    // ============================================================
    async getPricingForSetupUser() {
      const res = await this.pool.query(`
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
          ON b.kode = p.bidang_usaha_kode
        WHERE p.is_active = TRUE
      `);
      return res.rows;
    }

  // ============================================================
  private async setSearchPath(client: PoolClient) {
    await client.query(
      `SET search_path TO public,core,companies,operations,system`
    );
  }

  private async generateUniqueSlug(client: PoolClient, name: string) {
    const base = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    let slug = base;
    let i = 1;
    while (true) {
      const exists = await client.query(
        `SELECT 1 FROM core.tenants WHERE slug=$1`,
        [slug]
      );
      if (exists.rowCount === 0) return slug;
      slug = `${base}-${i++}`;
    }
  }
}
