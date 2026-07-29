//=================================================
// src/approvals/services/approval.service.ts
//=================================================
import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { ApproveDto } from './dto/approve.dto';
import { ForbiddenException } from '@nestjs/common';
import { APPROVAL_POLICY } from './policies/approval.policy';
import { AnggotaMutasiService } from '../koperasi/anggota-mutasi/anggota-mutasi.service';
import { MutasiService } from '../company-hrd/mutasi/mutasi.service';


@Injectable()
export class ApprovalService {
  private db = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
  constructor(
    private readonly anggotaMutasiService: AnggotaMutasiService,
    private readonly mutasiService: MutasiService, 
  ) {}

  // =========================
  // CREATE APPROVAL REQUEST
  // =========================
  async request(companyId: string, userId: string, dto: ApproveDto) {
    const client = await this.db.connect();

    try {
      await client.query('BEGIN');

      const res = await client.query(
        `
        INSERT INTO companies.approvals (
          company_id,
          entity_type,
          entity_id,
          requested_by
        )
        SELECT $1,$2,$3,$4
        WHERE NOT EXISTS (
          SELECT 1
          FROM companies.approvals
          WHERE entity_type = $2
            AND entity_id = $3
            AND status = 'pending'
        )
        RETURNING id
        `,
        [companyId, dto.entity_type, dto.entity_id, userId],
      );

      let approvalId: number | null = null;

      if (res.rowCount > 0) {
        approvalId = res.rows[0].id;
      }

      // 🔴 UPDATE MUTASI HARUS DI DALAM TRANSACTION YANG SAMA
      if (dto.entity_type === 'anggota_mutasi') {
        await client.query(
          `
          UPDATE koperasi.anggota_mutasi
          SET
            status_approval = 'pending',
            approval_id = $1
          WHERE id = $2
            AND status_approval = 'draft'
          `,
          [approvalId, dto.entity_id],
        );
      }

      await client.query('COMMIT');

      if (!approvalId) {
        return {
          status: 'already_pending',
          message: 'Pengajuan sudah menunggu persetujuan',
        };
      }

      return { id: approvalId };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

// =========================
// APPROVE (SECURE VERSION)
// =========================
async approve(id: string, approverId: string, note?: string) {
  // 1️⃣ Ambil data approval dulu
  const approvalRes = await this.db.query(
    `
    SELECT *
    FROM companies.approvals
    WHERE id = $1
    LIMIT 1
    `,
    [id],
  );

  const data = approvalRes.rows[0];

  if (!data) {
    throw new ForbiddenException('Approval tidak ditemukan');
  }

  if (data.status !== 'pending') {
    throw new ForbiddenException('Approval sudah diproses');
  }

  // ==========================
  // AMBIL SEMUA ROLE USER
  // ==========================
  const roleRes = await this.db.query(
    `
    SELECT r.name
    FROM core.user_roles ur
    JOIN core.roles r ON r.id = ur.role_id
    WHERE ur.user_id = $1
      AND r.is_active = true
    `,
    [approverId],
  );

  // Ambil semua role user
  const userRoles = roleRes.rows.map((r: any) =>
    String(r.name).trim().toLowerCase()
  );

  const policy = APPROVAL_POLICY[data.entity_type];

  if (!policy) {
    throw new ForbiddenException('Approval policy not found');
  }

  const allowedRoles = policy.approverRoles.map(r =>
    String(r).trim().toLowerCase()
  );

  const isAllowed = userRoles.some(role =>
    allowedRoles.includes(role)
  );

  if (!isAllowed) {
    throw new ForbiddenException('Anda tidak memiliki hak untuk approve');
  }

  // 4️⃣ Update approval status (SETELAH VALIDASI)
  const updateRes = await this.db.query(
    `
    UPDATE companies.approvals
    SET
      status = 'approved',
      approved_by = $1,
      approved_at = now(),
      note = $2
    WHERE id = $3
    RETURNING *
    `,
    [approverId, note ?? null, id],
  );

  const updated = updateRes.rows[0];

  // 5️⃣ Trigger domain logic
  if (updated.entity_type === 'company_manpower') {
    await this.db.query(
      `
      UPDATE companies.company_manpower
      SET status = 'approved'
      WHERE id = $1
        AND company_id = $2
      `,
      [updated.entity_id, updated.company_id],
    );
  }

  // ===== COMPANY MUTASI =====
  if (updated.entity_type === 'company_mutasi') {
    await this.mutasiService.approve(
      updated.company_id,
      updated.entity_id,
    );
  }
  
  if (updated.entity_type === 'jabatan') {
    await this.db.query(
      `
      UPDATE companies.company_jabatan
      SET status = 'approved',
          is_active = true
      WHERE id = $1
        AND company_id = $2
      `,
      [updated.entity_id, updated.company_id],
    );
  }

  if (updated.entity_type === 'struktur_posisi') {
    await this.db.query(
      `
      UPDATE companies.company_struktur
      SET is_active = true
      WHERE id = $1
        AND company_id = $2
      `,
      [updated.entity_id, updated.company_id],
    );
  }

  if (updated.entity_type === 'anggota_mutasi') {
    await this.anggotaMutasiService.approve(updated.entity_id);
  }

  // ============ employee request=============//    
  if (updated.entity_type === 'employee_request') {
    await this.db.query(
      `
      UPDATE companies.company_employee_requests
      SET updated_at = now()
      WHERE id = $1
        AND company_id = $2
      `,
      [updated.entity_id, updated.company_id],
    );
  }

  return updated;
}
  // =========================
  // REJECT (WITH TRIGGER)
  // =========================
  async reject(id: string, approverId: string, note?: string) {
    const res = await this.db.query(
      `
      UPDATE companies.approvals
      SET
        status = 'rejected',
        approved_by = $1,
        approved_at = now(),
        note = $2
      WHERE id = $3
      RETURNING *
      `,
      [approverId, note ?? null, id],
    );

    const data = res.rows[0];

    if (!data) {
      throw new ForbiddenException('Approval tidak ditemukan');
    }

    // ===== TRIGGER DOMAIN =====
    if (data.entity_type === 'manpower') {
      await this.db.query(
        `
        UPDATE companies.company_manpower
        SET status = 'rejected'
        WHERE id = $1
          AND company_id = $2
        `,
        [data.entity_id, data.company_id],
      );
    }

    if (data.entity_type === 'jabatan') {
      await this.db.query(
        `
        UPDATE companies.company_jabatan
        SET status = 'rejected'
        WHERE id = $1
          AND company_id = $2
        `,
        [data.entity_id, data.company_id],
      );
    }

    if (data.entity_type === 'struktur_posisi') {
      await this.db.query(
        `
        UPDATE companies.company_struktur
        SET is_active = false
        WHERE id = $1
          AND company_id = $2
        `,
        [data.entity_id, data.company_id],
      );
    }

    if (data.entity_type === 'company_mutasi') {
      await this.mutasiService.reject(
        data.company_id,
        data.entity_id,
      );
    }   
  // ============employee request=============//     
  if (data.entity_type === 'employee_request') {
    await this.db.query(
      `
      UPDATE companies.company_employee_requests
      SET approval_status = 'rejected'
      WHERE id = $1
        AND company_id = $2
      `,
      [data.entity_id, data.company_id],
    );
  }

    return data;
  }

  // =========================
  // LIST PENDING
  // =========================
  async listPending(companyId: string) {
    return this.db.query(
      `
      SELECT *
      FROM companies.approvals
      WHERE company_id = $1
        AND status = 'pending'
      ORDER BY created_at DESC
      `,
      [companyId],
    );
  }

  // =========================
  // LIST APPROVALS (FINAL)
  // =========================
  async list(
    companyId: string,
    status?: string,
    entityType?: string,
  ) {
    const conditions = [`a.company_id = $1`];
    const params: any[] = [companyId];

    if (status) {
      params.push(status);
      conditions.push(`a.status = $${params.length}`);
    }

    if (entityType) {
      params.push(entityType);
      conditions.push(`a.entity_type = $${params.length}`);
    }

    const query = `
      SELECT
        a.*,

        /* ===== SUBJECT NAME ===== */
        CASE
          WHEN a.entity_type = 'company_manpower' THEN mp.nama
          WHEN a.entity_type = 'company_mutasi' THEN mp2.nama
          WHEN a.entity_type = 'anggota_mutasi' THEN ag.nama
          WHEN a.entity_type = 'struktur_posisi' THEN cj.name
          WHEN a.entity_type = 'jabatan' THEN cj.name
          WHEN a.entity_type = 'employee_request' THEN mp3.nama
          ELSE NULL
        END AS nama,

        CASE
          WHEN a.entity_type = 'company_manpower' THEN mp.email
          WHEN a.entity_type = 'company_mutasi' THEN mp2.email
          WHEN a.entity_type = 'anggota_mutasi' THEN ag.email
          ELSE NULL
        END AS email,

        cj.name AS jabatan_name

      FROM companies.approvals a

      /* ===== MANPOWER ===== */
      LEFT JOIN companies.company_manpower mp
        ON mp.id = a.entity_id
        AND a.entity_type = 'company_manpower'

      /* ===== MUTASI ===== */
      LEFT JOIN companies.company_mutasi cm
        ON cm.id = a.entity_id
        AND a.entity_type = 'company_mutasi'

      LEFT JOIN companies.company_manpower mp2
        ON mp2.id = cm.manpower_id
              
      /* ===== STRUKTUR POSISI ===== */
      LEFT JOIN companies.company_struktur s
        ON s.id = a.entity_id
        AND a.entity_type = 'struktur_posisi'

      /* ===== JABATAN ===== */
      LEFT JOIN companies.company_jabatan cj
        ON (
          (a.entity_type = 'company_manpower' AND cj.id = mp.jabatan_id)
          OR
          (a.entity_type = 'jabatan' AND cj.id = a.entity_id)
          OR
          (a.entity_type = 'struktur_posisi' AND cj.id = s.jabatan_id)
        )

      /* ===== EMPLOYEE REQUEST ===== */
      LEFT JOIN companies.company_employee_requests er
        ON er.id = a.entity_id
        AND a.entity_type = 'employee_request'

      LEFT JOIN companies.company_manpower mp3
        ON mp3.id = er.manpower_id

      /* ===== ANGGOTA MUTASI ===== */
      LEFT JOIN koperasi.anggota_mutasi am
        ON am.id = a.entity_id
        AND a.entity_type = 'anggota_mutasi'

      LEFT JOIN koperasi.anggota ag
        ON ag.id = am.anggota_id

      WHERE ${conditions.join(' AND ')}
      ORDER BY a.created_at DESC
    `;

    const res = await this.db.query(query, params);
    return res.rows;
  }

  // =========================
  // DETAIL APPROVAL (FINAL)
  // =========================
  async detail(id: string, companyId: string) {
    const res = await this.db.query(
      `
      SELECT
        a.*,

        -- ===== REQUESTED / APPROVED USER =====
        u_req.nama AS requested_by_name,
        u_app.nama AS approved_by_name,

        -- ===== MANPOWER =====
        mp.nama,
        mp.email,
        mp.no_hp,
        mp.status AS manpower_status,

        -- ===== JABATAN =====
        cj.name AS jabatan_name

      FROM companies.approvals a

      LEFT JOIN core.users u_req
        ON u_req.id = a.requested_by

      LEFT JOIN core.users u_app
        ON u_app.id = a.approved_by

      LEFT JOIN companies.company_manpower mp
        ON mp.id = a.entity_id
        AND a.entity_type = 'company_manpower'

      LEFT JOIN companies.company_jabatan cj
        ON (
          (a.entity_type = 'company_manpower' AND cj.id = mp.jabatan_id)
          OR
          (a.entity_type = 'jabatan' AND cj.id = a.entity_id)
        )

      WHERE a.id = $1
        AND a.company_id = $2
      LIMIT 1
      `,
      [id, companyId],
    );

    return res.rows[0];
  }
}
