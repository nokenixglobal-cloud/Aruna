//======================================================
// apps\api\src\system\system-approval\system-approval.service.ts
//======================================================

import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class SystemApprovalService {
  private db = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // ==============================
  // LIST WAITING APPROVAL COMPANY
  // ==============================
  async getWaitingCompanyApprovals() {
    const res = await this.db.query(`
      SELECT
        a.id              AS approval_id,
        a.created_at      AS tanggal_bayar,
        u.id              AS user_id,
        u.nama,
        u.email,
        u.deposit_amount,
        u.created_at      AS tanggal_daftar,
        c.id              AS company_id,
        c.company_name,
        COUNT(cu.unit_uuid) AS jumlah_unit
      FROM system.approvals a
      JOIN core.users u ON u.id = a.requested_by
      LEFT JOIN companies.company c ON c.id = a.company_id
      LEFT JOIN companies.company_units cu ON cu.company_id = c.id
      WHERE a.entity_type = 'company'
        AND a.status = 'pending'
      GROUP BY a.id, u.id, c.id, c.company_name
      ORDER BY a.created_at DESC
    `);

    return res.rows;
  }

  // ============================================
  // LIST ALL PENDING APPROVALS (UNIVERSAL)
  // ============================================
  async getAllPendingApprovals() {
    const res = await this.db.query(`
      SELECT
        a.id,
        a.entity_type,
        a.status,
        a.created_at,

        u.nama AS requested_by_name,

        CASE
          WHEN a.entity_type = 'company' THEN c.company_name
          WHEN a.entity_type = 'organizer' THEN eo.name
          WHEN a.entity_type = 'event'     THEN eo.name
          ELSE '-'
        END AS entity_name

      FROM system.approvals a

      LEFT JOIN core.users u
        ON u.id = a.requested_by

      LEFT JOIN companies.company c
        ON c.id = a.entity_id
        AND a.entity_type = 'company'

      LEFT JOIN events.events eo
        ON eo.id = a.entity_id
        AND a.entity_type IN ('organizer', 'event')

      WHERE a.status = 'pending'
      ORDER BY a.created_at DESC
    `);

    return res.rows;
  }

  // ============================================
  // GET APPROVAL DETAIL (UNIVERSAL)
  // ============================================
  async getApprovalDetail(approvalId: number) {
    const res = await this.db.query(`
      SELECT
        a.id,
        a.entity_type,
        a.status,
        a.created_at,
        u.nama AS requested_by_name,

        CASE
          WHEN a.entity_type = 'company' THEN c.company_name
          WHEN a.entity_type = 'organizer' THEN eo.name
          ELSE '-'
        END AS entity_name

      FROM system.approvals a
      LEFT JOIN core.users u ON u.id = a.requested_by
      LEFT JOIN companies.company c
        ON c.id = a.entity_id AND a.entity_type = 'company'
      LEFT JOIN events.events eo
        ON eo.id = a.entity_id AND a.entity_type = 'organizer'
      WHERE a.id = $1
      LIMIT 1
    `, [approvalId]);

    return res.rows[0] || null;
  }
  
  // ============================================
  // LIST APPROVED EVENT ORGANIZERS
  // ============================================
  async getApprovedOrganizers() {
    const res = await this.db.query(`
      SELECT
        u.id,
        u.nama,
        u.email,
        u.created_at,
        a.approved_at
      FROM core.user_roles ur
      JOIN core.roles r ON r.id = ur.role_id
      JOIN core.users u ON u.id = ur.user_id
      LEFT JOIN system.approvals a
        ON a.requested_by = u.id
        AND a.entity_type = 'organizer'
      WHERE r.name = 'EVENT_ORGANIZER'
      ORDER BY a.approved_at DESC NULLS LAST
    `);

    return res.rows;
  }

  // ==============================
  // APPROVE EVENT (PUBLISH EVENT)
  // ==============================
  async approveEvent(approvalId: number, adminId: string) {
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");

      // 1️⃣ UPDATE APPROVAL
      const res = await client.query(
        `
        UPDATE system.approvals
        SET status = 'approved',
            approved_by = $1::uuid,
            approved_at = NOW()
        WHERE id = $2
          AND entity_type = 'event'
          AND status = 'pending'
        RETURNING *
        `,
        [adminId, approvalId]
      );

      const approval = res.rows[0];
      if (!approval) {
        await client.query("ROLLBACK");
        return null;
      }

      const eventId = approval.entity_id;

      // 2️⃣ PUBLISH EVENT
      await client.query(
        `
        UPDATE events.events
        SET status = 'published',
            approval_status = 'approved'
        WHERE id = $1
        `,
        [eventId]
      );

      await client.query("COMMIT");
      return approval;

    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  // ==============================
  // APPROVE COMPANY (SYSTEM LEVEL)
  // ==============================
  async approveCompany(approvalId: number, adminId: string) {
    const client = await this.db.connect();

    try {
      await client.query('BEGIN');

      // 1️⃣ APPROVAL STATUS
      const res = await client.query(
        `
        UPDATE system.approvals
        SET status = 'approved',
            approved_by = $1::uuid,
            approved_at = NOW()
        WHERE id = $2::bigint
          AND status = 'pending'
        RETURNING *
        `,
        [adminId, approvalId],
      );

      const approval = res.rows[0];
      if (!approval) {
        await client.query('ROLLBACK');
        return null;
      }

      const companyId = approval.entity_id;
      const userId = approval.requested_by;

// 2️⃣ AKTIFKAN COMPANY (status smallint)
await client.query(
  `UPDATE companies.company SET status = 1 WHERE id = $1`,
  [companyId],
);

      // 3️⃣ HAPUS ROLE SELLER (JIKA ADA)
      await client.query(
        `
        DELETE FROM core.user_roles
        WHERE user_id = $1
          AND role_id = (
            SELECT id FROM core.roles WHERE name = 'SELLER'
          )
        `,
        [userId],
      );

      // 4️⃣ TAMBAH ROLE OWNER
      await client.query(
        `
        INSERT INTO core.user_roles (user_id, role_id, tenant_id)
        SELECT
          $1,
          r.id,
          c.tenant_id
        FROM core.roles r
        JOIN companies.company c ON c.id = $2
        WHERE r.name = 'OWNER'
        ON CONFLICT DO NOTHING
        `,
        [userId, companyId],
      );

      // 4️⃣.1 CEK / BUAT JABATAN OWNER
      const ownerJabatan = await client.query(
        `
        SELECT id FROM companies.company_jabatan
        WHERE company_id = $1
          AND LOWER(name) = 'owner'
        LIMIT 1
        `,
        [companyId],
      );

      let ownerJabatanId;

      if (!ownerJabatan.rows.length) {
        const insertOwner = await client.query(
          `
          INSERT INTO companies.company_jabatan
            (id, company_id, name, level, description, is_active, created_at)
          VALUES
            (gen_random_uuid(), $1, 'Owner', 1, 'Pemilik Perusahaan', true, NOW())
          RETURNING id
          `,
          [companyId],
        );

        ownerJabatanId = insertOwner.rows[0].id;
      } else {
        ownerJabatanId = ownerJabatan.rows[0].id;
      }

      // 4️⃣.2 UPDATE MANPOWER OWNER JADI OWNER
      await client.query(
        `
        UPDATE companies.company_manpower
        SET jabatan_id = $1
        WHERE user_id = $2
          AND company_id = $3
        `,
        [ownerJabatanId, userId, companyId],
      );

      // 5️⃣ UPDATE STATUS USER
      await client.query(
        `
        UPDATE core.users
        SET is_approved = true,
            status_setup = 'approved'
        WHERE id = $1
        `,
        [userId],
      );

      await client.query('COMMIT');
      return approval;

    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ==============================
  // APPROVE ORGANIZER (EO FLOW)
  // ==============================
  async approveOrganizer(approvalId: number, adminId: string) {
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");

      const res = await client.query(
        `
        UPDATE system.approvals
        SET status = 'approved',
            approved_by = $1::uuid,
            approved_at = NOW()
        WHERE id = $2
          AND entity_type = 'organizer'
          AND status = 'pending'
        RETURNING *
        `,
        [adminId, approvalId]
      );

      const approval = res.rows[0];
      if (!approval) {
        await client.query("ROLLBACK");
        return null;
      }

      const userId = approval.requested_by;

      // Tambah role EVENT_ORGANIZER (tanpa tenant)
      await client.query(
        `
        INSERT INTO core.user_roles (user_id, role_id)
        SELECT $1, id FROM core.roles
        WHERE name = 'EVENT_ORGANIZER'
        ON CONFLICT DO NOTHING
        `,
        [userId]
      );

      await client.query(
        `
        UPDATE core.users
        SET is_approved = true,
            status_setup = 'approved'
        WHERE id = $1
        `,
        [userId]
      );

      await client.query("COMMIT");
      return approval;

    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
}
