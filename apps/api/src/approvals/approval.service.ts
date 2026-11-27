//===========================================
// apps/api/src/approvals/approval.service.ts
//===========================================

import {
  Injectable,
  ForbiddenException,
  Inject,
} from '@nestjs/common';

import { Pool, PoolClient } from 'pg';
import { ApproveDto } from './dto/approve.dto';
import { APPROVAL_POLICY } from './policies/approval.policy';
import { SetupDraftHandler } from './handlers/setup-draft.handler';
import { SetupDraftVerificationHandler } from './handlers/setup-draft-verification.handler';
import { TenantOnboardingHandler } from './handlers/tenant-onboarding.handler';

@Injectable()
export class ApprovalService {
  constructor(
    @Inject('PG_POOL')
    private readonly db: Pool,

    private readonly setupDraftHandler: SetupDraftHandler,
    private readonly setupDraftVerificationHandler: SetupDraftVerificationHandler,
    private readonly tenantOnboardingHandler: TenantOnboardingHandler,
  ) {}

  // ============================================================
  // HANDLER REGISTRY
  //
  // ApprovalService hanya menentukan handler berdasarkan
  // entity_type.
  //
  // Business logic tetap berada di masing-masing handler.
  // ============================================================
  private getHandler(entityType: string) {
    const handlers: Record<string, any> = {
      setup_draft:
        this.setupDraftHandler,

      setup_draft_verification:
        this.setupDraftVerificationHandler,

      tenant_onboarding_request:
        this.tenantOnboardingHandler,

    };

    return handlers[entityType] ?? null;
  }

  private async assertSystemApprovalPermission(requester: any, action: "read" | "approve") {
    if (requester?.auth_type !== "admin" || requester?.isSuperAdmin === true) return;
    const userId = String(requester?.id ?? "").trim();
    if (!userId) throw new ForbiddenException("Identitas administrator tidak ditemukan.");

    const result = await this.db.query(
      `
        SELECT 1
        FROM core.user_roles ur
        INNER JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
        INNER JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
        INNER JOIN core.role_permissions rp ON rp.role_id = r.id
        INNER JOIN core.permissions p ON p.id = rp.permission_id AND p.is_active = TRUE
        INNER JOIN core.menus m ON m.permission_key = p.feature_key
          AND regexp_replace(m.route, '/+$', '') = '/admin/approvals'
          AND m.is_active = TRUE AND m.is_visible = TRUE
        INNER JOIN core.menu_system ms ON ms.menu_id = m.id
        WHERE ur.user_id = $1::uuid
          AND LOWER(TRIM(rs.name)) = 'system'
          AND LOWER(TRIM(p.action)) = $2::text
        LIMIT 1
      `,
      [userId, action],
    );

    if ((result.rowCount ?? 0) === 0) {
      throw new ForbiddenException(action === "read"
        ? "Role Anda tidak memiliki izin Lihat untuk menu Approval."
        : "Role Anda tidak memiliki izin Setujui untuk menu Approval.");
    }
  }

  private assertRegionalOnboardingAccess(approver: any, provinceId?: unknown, kabupatenId?: unknown) {
    if (String(approver?.scope ?? '').toLowerCase() !== 'system') {
      throw new ForbiddenException('Akses khusus administrator sistem.');
    }
    if (approver?.isSuperAdmin === true) return;

    const level = String(approver?.admin_scope_level ?? '').toUpperCase();
    const assignedProvince = String(approver?.admin_province_id ?? '');
    const assignedKabupaten = String(approver?.admin_kabupaten_id ?? '');
    const recordProvince = String(provinceId ?? '');
    const recordKabupaten = String(kabupatenId ?? '');

    if (level === 'GLOBAL') return;
    if (level === 'PROVINCE' && assignedProvince && recordProvince === assignedProvince) return;
    if (level === 'KABUPATEN' && assignedProvince && assignedKabupaten && recordProvince === assignedProvince && recordKabupaten === assignedKabupaten) return;
    throw new ForbiddenException('Pengajuan berada di luar wilayah penugasan admin.');
  }

  async approveTenantApplication(id: string, approver: any, note?: string) {
    await this.assertSystemApprovalPermission(approver, "approve");
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      const targetResult = await client.query(
        `SELECT provinsi_id, kabupaten_id, status FROM core.tenant_onboarding_requests WHERE id = $1::uuid FOR UPDATE`,
        [id],
      );
      const target = targetResult.rows[0];
      if (!target) throw new ForbiddenException('Pengajuan tenant tidak ditemukan.');
      if (target.status !== 'WAITING_VERIFICATION' && approver?.isSuperAdmin !== true) {
        throw new ForbiddenException('Admin wilayah hanya dapat memverifikasi dokumen. Persetujuan aktivasi setelah pembayaran hanya dapat dilakukan Super Admin.');
      }
      this.assertRegionalOnboardingAccess(approver, target.provinsi_id, target.kabupaten_id);
      const handler = this.getHandler('tenant_onboarding_request');
      const result = await handler.approve(client, id, approver.id, note);
      await client.query('COMMIT');
      return { success: true, ...result };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async rejectTenantApplication(id: string, approver: any, reason: string) {
    await this.assertSystemApprovalPermission(approver, "approve");
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      const targetResult = await client.query(
        `SELECT provinsi_id, kabupaten_id, status FROM core.tenant_onboarding_requests WHERE id = $1::uuid FOR UPDATE`,
        [id],
      );
      const target = targetResult.rows[0];
      if (!target) throw new ForbiddenException('Pengajuan tenant tidak ditemukan.');
      if (target.status !== 'WAITING_VERIFICATION' && approver?.isSuperAdmin !== true) {
        throw new ForbiddenException('Admin wilayah hanya dapat memverifikasi dokumen. Keputusan setelah pembayaran hanya dapat dilakukan Super Admin.');
      }
      this.assertRegionalOnboardingAccess(approver, target.provinsi_id, target.kabupaten_id);
      const handler = this.getHandler('tenant_onboarding_request');
      const result = await handler.reject(client, id, approver.id, reason);
      await client.query('COMMIT');
      return { success: true, application: result };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async decideCompanyVerification(id: string, approver: any, decision: 'approve' | 'reject', note?: string) {
    if (String(approver?.scope ?? '').toLowerCase() !== 'system') {
      throw new ForbiddenException('Akses khusus administrator sistem.');
    }
    await this.assertSystemApprovalPermission(approver, "approve");
    const rejectionReason = String(note ?? '').trim();
    if (decision === 'reject' && !rejectionReason) {
      throw new ForbiddenException('Alasan penolakan wajib diisi.');
    }

    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      const approvalResult = await client.query(
        `SELECT * FROM companies.approvals
         WHERE id = $1 AND entity_type = 'setup_draft_verification'
         FOR UPDATE`,
        [id],
      );
      const approval = approvalResult.rows[0];
      if (!approval) {
        throw new ForbiddenException('Pengajuan verifikasi Company tidak ditemukan.');
      }
      if (approval.status !== 'pending') {
        throw new ForbiddenException('Pengajuan verifikasi Company sudah diproses.');
      }

      const draftLocation = await client.query(
        `SELECT
           COALESCE(company_data->>'provinsi_id', company_data->>'provinceId') AS province_id,
           COALESCE(company_data->>'kabupaten_id', company_data->>'regencyId') AS kabupaten_id
         FROM companies.setup_drafts
         WHERE id = $1::uuid
         LIMIT 1`,
        [approval.entity_id],
      );
      const location = draftLocation.rows[0];
      if (!location) throw new ForbiddenException('Lokasi pengajuan Company tidak ditemukan.');
      this.assertRegionalOnboardingAccess(approver, location.province_id, location.kabupaten_id);

      const systemCompanyResult = await client.query(
        `SELECT id FROM system.system_company WHERE is_active = TRUE ORDER BY created_at ASC LIMIT 1`,
      );
      const systemCompanyId = systemCompanyResult.rows[0]?.id;
      if (!systemCompanyId || String(approval.company_id) !== String(systemCompanyId)) {
        throw new ForbiddenException('Pengajuan bukan bagian dari antrean verifikasi sistem.');
      }

      const handler = this.setupDraftVerificationHandler;
      const result = decision === 'approve'
        ? await handler.approve(client, approval.entity_id, approver.id, note)
        : await handler.reject(client, approval.entity_id, approver.id, rejectionReason);

      const status = decision === 'approve' ? 'approved' : 'rejected';
      const updateResult = await client.query(
        `UPDATE companies.approvals
         SET status = $1, approved_by = $2::uuid, approved_at = NOW(), note = $3
         WHERE id = $4 AND status = 'pending'
         RETURNING id, status, entity_type, entity_id, approved_by, approved_at, note`,
        [status, approver.id, decision === 'approve' ? (note ?? null) : rejectionReason, id],
      );
      if (!updateResult.rows[0]) {
        throw new ForbiddenException('Status pengajuan verifikasi gagal diperbarui.');
      }

      await client.query('COMMIT');
      return { success: true, approval: updateResult.rows[0], result };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // ============================================================
  // VALIDATE APPROVER
  // ============================================================
  private async validateApprover(
    client: PoolClient,
    entityType: string,
    approverId: string,
    companyId?: string,
    approval?: any,
  ) {
    const roleRes = await client.query(
      `
      SELECT
        r.name
      FROM core.user_roles ur
      JOIN core.roles r
        ON r.id = ur.role_id
      WHERE ur.user_id = $1
        AND r.is_active = true
      `,
      [approverId],
    );

    const userRoles = roleRes.rows.map(
      (row: any) =>
        String(row.name || '')
          .trim()
          .toLowerCase(),
    );

    const policy =
      APPROVAL_POLICY[entityType];

    if (!policy) {
      throw new ForbiddenException(
        'Approval policy not found',
      );
    }

    const allowedRoles =
      policy.approverRoles.map(
        (role) =>
          String(role)
            .trim()
            .toLowerCase(),
      );

    const isAllowed =
      userRoles.some(
        (role) =>
          allowedRoles.includes(role),
      );

    if (!isAllowed) {
      throw new ForbiddenException(
        'Anda tidak memiliki hak untuk melakukan approval',
      );
    }

    return {
      userRoles,
      allowedRoles,
    };
  }

  // ============================================================
  // VALIDATE APPROVAL COMPANY
  //
  // Semua approval sekarang company_id NOT NULL.
  //
  // Approval hanya boleh diproses oleh user dari company
  // yang sama dengan approval tersebut.
  // ============================================================
  private validateCompanyAccess(
    approval: any,
    companyId: string,
  ) {
    if (!companyId) {
      throw new ForbiddenException(
        'Company ID tidak ditemukan',
      );
    }

    if (!approval.company_id) {
      throw new ForbiddenException(
        'Company ID pada approval tidak ditemukan',
      );
    }

    if (
      String(approval.company_id) !==
      String(companyId)
    ) {
      throw new ForbiddenException(
        'Approval bukan milik company ini',
      );
    }
  }

  // ============================================================
  // CREATE APPROVAL REQUEST
  // ============================================================
  async request(
    companyId: string,
    userId: string,
    dto: ApproveDto,
  ) {
    if (dto.entity_type === 'tenant_onboarding_request') {
      throw new ForbiddenException(
        'Pengajuan tenant standar harus melalui alur onboarding tenant.',
      );
    }
    if (dto.entity_type === 'setup_draft_verification') {
      throw new ForbiddenException(
        'Verifikasi Company dibuat otomatis saat data onboarding dikirim.',
      );
    }

    if (!companyId) {
      throw new ForbiddenException(
        'Company ID tidak ditemukan',
      );
    }

    const client =
      await this.db.connect();

    try {
      await client.query('BEGIN');

      // ========================================================
      // VALIDASI ENTITY TYPE
      // ========================================================
      const policy =
        APPROVAL_POLICY[dto.entity_type];

      if (!policy) {
        throw new ForbiddenException(
          'Approval policy not found',
        );
      }

      // ========================================================
      // INSERT APPROVAL
      //
      // company_id WAJIB.
      //
      // Duplicate pending dibatasi dalam company yang sama.
      // ========================================================
      const res =
        await client.query(
          `
          INSERT INTO companies.approvals (
            company_id,
            entity_type,
            entity_id,
            requested_by
          )
          SELECT
            $1::uuid,
            $2,
            $3::uuid,
            $4::uuid
          WHERE NOT EXISTS (
            SELECT 1
            FROM companies.approvals
            WHERE company_id = $1::uuid
              AND entity_type = $2
              AND entity_id = $3::uuid
              AND status = 'pending'
          )
          RETURNING
            id,
            company_id,
            entity_type,
            entity_id,
            status,
            requested_by,
            created_at
          `,
          [
            companyId,
            dto.entity_type,
            dto.entity_id,
            userId,
          ],
        );

      let approvalId:
        | number
        | null = null;

      if (
        res.rowCount &&
        res.rowCount > 0
      ) {
        approvalId =
          res.rows[0].id;
      }

      await client.query('COMMIT');

      if (!approvalId) {
        return {
          status: 'already_pending',
          message:
            'Pengajuan sudah menunggu persetujuan',
        };
      }

      return {
        id: approvalId,
      };
    } catch (err) {
      await client.query(
        'ROLLBACK',
      );

      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================
  // APPROVE
  // ============================================================
  async approve(
    id: string,
    approverId: string,
    companyId: string,
    note?: string,
    approver?: any,
  ) {
    const client =
      await this.db.connect();

    try {
      await client.query('BEGIN');

      // ========================================================
      // 1. LOCK APPROVAL
      // ========================================================
      const approvalRes =
        await client.query(
          `
          SELECT *
          FROM companies.approvals
          WHERE id = $1
          FOR UPDATE
          `,
          [id],
        );

      const approval =
        approvalRes.rows[0];

      if (!approval) {
        throw new ForbiddenException(
          'Approval tidak ditemukan',
        );
      }

      if (approver?.auth_type === 'admin' && approver?.isSuperAdmin !== true) {
        await this.assertSystemApprovalPermission(approver, "approve");
        if (String(approval.entity_type) !== 'setup_draft_verification') {
          throw new ForbiddenException('Admin wilayah hanya dapat memverifikasi dokumen onboarding. Persetujuan aktivasi setelah pembayaran hanya dapat dilakukan Super Admin.');
        }
        const region = await client.query(
          `SELECT COALESCE(company_data->>'provinsi_id', company_data->>'provinceId') AS province_id,
                  COALESCE(company_data->>'kabupaten_id', company_data->>'regencyId') AS kabupaten_id
           FROM companies.setup_drafts WHERE id = $1::uuid LIMIT 1`,
          [approval.entity_id],
        );
        if (!region.rows[0]) throw new ForbiddenException('Lokasi onboarding tidak ditemukan.');
        this.assertRegionalOnboardingAccess(approver, region.rows[0].province_id, region.rows[0].kabupaten_id);
      }

      if (approval.entity_type === 'tenant_onboarding_request') {
        throw new ForbiddenException(
          'Persetujuan tenant standar harus diproses melalui antrean Super Admin.',
        );
      }

      if (approval.entity_type === 'jabatan' || approval.entity_type === 'struktur_posisi') {
        throw new ForbiddenException(
          'Pengajuan Jabatan dan Struktur diproses melalui Approval Engine.',
        );
      }
      if (approval.entity_type === 'company_manpower') {
        throw new ForbiddenException(
          'Pengajuan Manpower diproses melalui Approval Engine.',
        );
      }
      if (approval.entity_type === 'fund_request') {
        throw new ForbiddenException(
          'Permintaan Dana diproses melalui Approval Engine.',
        );
      }
      if (approval.entity_type === 'employee_request' || approval.entity_type === 'staff_request') {
        throw new ForbiddenException(
          'Pengajuan karyawan diproses melalui Approval Engine.',
        );
      }
      if (approval.entity_type === 'team_access') {
        throw new ForbiddenException('Pengguna & Akses Tim diproses melalui Approval Engine.');
      }
      if (approval.entity_type === 'asset_maintenance') {
        throw new ForbiddenException('Perawatan Aset diproses melalui Approval Engine.');
      }
      if (approval.entity_type === 'company_mutasi') {
        throw new ForbiddenException('Mutasi Karyawan diproses melalui Approval Engine.');
      }
      if (approval.entity_type === 'anggota_mutasi') {
        throw new ForbiddenException('Mutasi Anggota Koperasi diproses melalui Approval Engine.');
      }

      if (
        approval.status !==
        'pending'
      ) {
        throw new ForbiddenException(
          'Approval sudah diproses',
        );
      }

      // ========================================================
      // 2. COMPANY ACCESS
      // ========================================================
      this.validateCompanyAccess(
        approval,
        companyId,
      );

      // ========================================================
      // 3. VALIDASI ROLE
      // ========================================================
      await this.validateApprover(
        client,
        approval.entity_type,
        approverId,
        companyId,
        approval,
      );

      // ========================================================
      // 4. CARI HANDLER
      // ========================================================
      const handler =
        this.getHandler(
          approval.entity_type,
        );

      if (!handler) {
        throw new ForbiddenException(
          `Approval handler untuk entity_type "${approval.entity_type}" tidak ditemukan`,
        );
      }

      // ========================================================
      // 5. BUSINESS LOGIC
      //
      // Signature handler TIDAK dipaksakan sama.
      //
      // setup_draft:
      //   approve(client, entityId, approverId, note)
      // lainnya:
      //   approve(client, entityId, companyId)
      // ========================================================
      let businessResult: any;

      if (approval.entity_type === 'setup_draft' || approval.entity_type === 'setup_draft_verification') {
        businessResult =
          await handler.approve(
            client,
            approval.entity_id,
            approverId,
            note,
          );
      } else {
        businessResult =
          await handler.approve(
            client,
            approval.entity_id,
            companyId,
          );
      }

      // ========================================================
      // 6. UPDATE APPROVAL
      //
      // Handler TIDAK menyentuh companies.approvals.
      // ========================================================
      const updateRes =
        await client.query(
          `
          UPDATE companies.approvals
          SET
            status = 'approved',
            approved_by = $1::uuid,
            approved_at = NOW(),
            note = $2
          WHERE id = $3
            AND status = 'pending'
          RETURNING *
          `,
          [
            approverId,
            note ?? null,
            id,
          ],
        );

      const updated =
        updateRes.rows[0];

      if (!updated) {
        throw new ForbiddenException(
          'Approval gagal diperbarui',
        );
      }

      await client.query('COMMIT');

      return {
        ...updated,
        result:
          businessResult,
      };
    } catch (err) {
      await client.query(
        'ROLLBACK',
      );

      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================
  // REJECT
  // ============================================================
  async reject(
    id: string,
    approverId: string,
    companyId: string,
    note?: string,
    approver?: any,
  ) {
    const client =
      await this.db.connect();

    try {
      await client.query("BEGIN");

      // ========================================================
      // 1. LOCK APPROVAL
      // ========================================================
      const approvalRes =
        await client.query(
          `
          SELECT *
          FROM companies.approvals
          WHERE id = $1
          FOR UPDATE
          `,
          [id],
        );

      const approval =
        approvalRes.rows[0];

      if (!approval) {
        throw new ForbiddenException(
          "Approval tidak ditemukan",
        );
      }

      if (approver?.auth_type === 'admin' && approver?.isSuperAdmin !== true) {
        await this.assertSystemApprovalPermission(approver, "approve");
        if (String(approval.entity_type) !== 'setup_draft_verification') {
          throw new ForbiddenException('Admin wilayah hanya dapat memverifikasi dokumen onboarding. Keputusan aktivasi setelah pembayaran hanya dapat dilakukan Super Admin.');
        }
        const region = await client.query(
          `SELECT COALESCE(company_data->>'provinsi_id', company_data->>'provinceId') AS province_id,
                  COALESCE(company_data->>'kabupaten_id', company_data->>'regencyId') AS kabupaten_id
           FROM companies.setup_drafts WHERE id = $1::uuid LIMIT 1`,
          [approval.entity_id],
        );
        if (!region.rows[0]) throw new ForbiddenException('Lokasi onboarding tidak ditemukan.');
        this.assertRegionalOnboardingAccess(approver, region.rows[0].province_id, region.rows[0].kabupaten_id);
      }

      if (approval.entity_type === 'tenant_onboarding_request') {
        throw new ForbiddenException(
          'Persetujuan tenant standar harus diproses melalui antrean Super Admin.',
        );
      }

      if (approval.entity_type === 'jabatan' || approval.entity_type === 'struktur_posisi') {
        throw new ForbiddenException(
          'Pengajuan Jabatan dan Struktur diproses melalui Approval Engine.',
        );
      }
      if (approval.entity_type === 'company_manpower') {
        throw new ForbiddenException(
          'Pengajuan Manpower diproses melalui Approval Engine.',
        );
      }
      if (approval.entity_type === 'fund_request') {
        throw new ForbiddenException(
          'Permintaan Dana diproses melalui Approval Engine.',
        );
      }
      if (approval.entity_type === 'employee_request' || approval.entity_type === 'staff_request') {
        throw new ForbiddenException(
          'Pengajuan karyawan diproses melalui Approval Engine.',
        );
      }
      if (approval.entity_type === 'team_access') {
        throw new ForbiddenException('Pengguna & Akses Tim diproses melalui Approval Engine.');
      }
      if (approval.entity_type === 'asset_maintenance') {
        throw new ForbiddenException('Perawatan Aset diproses melalui Approval Engine.');
      }
      if (approval.entity_type === 'company_mutasi') {
        throw new ForbiddenException('Mutasi Karyawan diproses melalui Approval Engine.');
      }
      if (approval.entity_type === 'anggota_mutasi') {
        throw new ForbiddenException('Mutasi Anggota Koperasi diproses melalui Approval Engine.');
      }

      if (
        approval.status !==
        "pending"
      ) {
        throw new ForbiddenException(
          "Approval sudah diproses",
        );
      }

      // ========================================================
      // 2. COMPANY ACCESS
      // ========================================================
      this.validateCompanyAccess(
        approval,
        companyId,
      );

      // ========================================================
      // 3. VALIDASI ROLE
      // ========================================================
      await this.validateApprover(
        client,
        approval.entity_type,
        approverId,
        companyId,
        approval,
      );

      // ========================================================
      // 4. CARI HANDLER
      // ========================================================
      const handler =
        this.getHandler(
          approval.entity_type,
        );

      if (!handler) {
        throw new ForbiddenException(
          `Approval handler untuk entity_type "${approval.entity_type}" tidak ditemukan`,
        );
      }

      // ========================================================
      // 5. BUSINESS LOGIC
      // ========================================================
      let businessResult: any;

      if (approval.entity_type === "setup_draft" || approval.entity_type === "setup_draft_verification") {
        businessResult =
          await handler.reject(
            client,
            approval.entity_id,
            approverId,
            note,
          );
      } else {
        businessResult =
          await handler.reject(
            client,
            approval.entity_id,
            companyId,
          );
      }

      // ========================================================
      // 6. ENTITY LAIN
      //
      // Entity lain tetap menggunakan mekanisme
      // rejected seperti sebelumnya.
      // ========================================================
      const updateRes =
        await client.query(
          `
          UPDATE companies.approvals
          SET
            status = 'rejected',
            approved_by = $1::uuid,
            approved_at = NOW(),
            note = $2
          WHERE id = $3
            AND status = 'pending'
          RETURNING *
          `,
          [
            approverId,
            note ?? null,
            id,
          ],
        );

      const updated =
        updateRes.rows[0];

      if (!updated) {
        throw new ForbiddenException(
          "Approval gagal diperbarui",
        );
      }

      await client.query(
        "COMMIT",
      );

      return {
        ...updated,
        result:
          businessResult,
      };
    } catch (err) {
      await client.query(
        "ROLLBACK",
      );

      throw err;
    } finally {
      client.release();
    }
  }
  // ============================================================
  // LIST PENDING
  //
  // SEMUA approval sekarang berdasarkan company_id.
  //
  // Jika company system digunakan oleh Super Admin,
  // maka setup_draft juga berada pada company system tersebut.
  // ============================================================
  async listPending(
    companyId?: string | null,
    requester?: any,
  ) {
    await this.assertSystemApprovalPermission(requester, "read");
    if (!companyId) {
      throw new ForbiddenException(
        'Company ID tidak ditemukan',
      );
    }

    const conditions = [
      `approval_pending.company_id = $1`,
      `approval_pending.status = 'pending'`,
      `approval_pending.entity_type NOT IN ('jabatan', 'struktur_posisi', 'company_manpower', 'fund_request', 'employee_request', 'staff_request', 'team_access', 'asset_maintenance', 'company_mutasi', 'anggota_mutasi')`,
    ];
    const params: any[] = [companyId];
    if (requester?.auth_type === 'admin' && requester?.isSuperAdmin !== true) {
      conditions.push(`approval_pending.entity_type = 'setup_draft_verification'`);
      const scopeLevel = String(requester.admin_scope_level ?? '').toUpperCase();
      if (scopeLevel !== 'GLOBAL') {
        params.push(scopeLevel);
        params.push(String(requester.admin_province_id ?? ''));
        params.push(String(requester.admin_kabupaten_id ?? ''));
        conditions.push(`EXISTS (
          SELECT 1 FROM companies.setup_drafts scoped_draft
          WHERE scoped_draft.id = approval_pending.entity_id
            AND COALESCE(scoped_draft.company_data->>'provinsi_id', scoped_draft.company_data->>'provinceId') = $3::text
            AND ($2::text = 'PROVINCE' OR ($2::text = 'KABUPATEN' AND COALESCE(scoped_draft.company_data->>'kabupaten_id', scoped_draft.company_data->>'regencyId') = $4::text))
        )`);
      }
    }

    const res =
      await this.db.query(
        `
        SELECT *
        FROM companies.approvals approval_pending
        WHERE ${conditions.join(' AND ')}
        ORDER BY created_at DESC
        `,
        params,
      );

    return res;
  }

  // ============================================================
  // LIST APPROVALS + STATS
  // ============================================================
  async list(
    companyId?: string | null,
    status?: string,
    entityType?: string,
    requester?: any,
  ) {
    await this.assertSystemApprovalPermission(requester, "read");
    if (!companyId) {
      throw new ForbiddenException(
        'Company ID tidak ditemukan',
      );
    }

    const conditions: string[] = [];
    const params: any[] = [];

    // ========================================================
    // COMPANY SCOPE
    // ========================================================
    params.push(companyId);

    conditions.push(
      `a.company_id = $${params.length}`,
    );
    conditions.push(`a.entity_type NOT IN ('jabatan', 'struktur_posisi', 'company_manpower', 'fund_request', 'employee_request', 'staff_request', 'team_access', 'asset_maintenance', 'company_mutasi', 'anggota_mutasi')`);

    const isRegionalAdmin = requester?.auth_type === 'admin' && requester?.isSuperAdmin !== true;
    if (isRegionalAdmin) {
      conditions.push(`a.entity_type = 'setup_draft_verification'`);
      const scopeLevel = String(requester.admin_scope_level ?? '').toUpperCase();
      if (scopeLevel !== 'GLOBAL') {
        params.push(scopeLevel);
        const scopeParam = params.length;
        params.push(String(requester.admin_province_id ?? ''));
        const provinceParam = params.length;
        params.push(String(requester.admin_kabupaten_id ?? ''));
        const kabupatenParam = params.length;
        conditions.push(`COALESCE(setup_draft.company_data->>'provinsi_id', setup_draft.company_data->>'provinceId') = $${provinceParam}::text`);
        conditions.push(`($${scopeParam}::text = 'PROVINCE' OR ($${scopeParam}::text = 'KABUPATEN' AND COALESCE(setup_draft.company_data->>'kabupaten_id', setup_draft.company_data->>'regencyId') = $${kabupatenParam}::text))`);
      }
    }

    // ========================================================
    // STATUS FILTER
    // ========================================================
    if (
      status &&
      status !== 'all'
    ) {
      params.push(status);

      conditions.push(
        `a.status = $${params.length}`,
      );
    }

    // ========================================================
    // ENTITY TYPE FILTER
    // ========================================================
    if (
      entityType &&
      entityType !== 'all'
    ) {
      params.push(entityType);

      conditions.push(
        `a.entity_type = $${params.length}`,
      );
    }

    // ========================================================
    // MAIN QUERY
    // ========================================================
    const query = `
      SELECT
        a.*,

        u_req.nama AS requested_by_name,

        u_req.email AS requested_by_email,

        CASE
          WHEN a.entity_type IN ('setup_draft', 'setup_draft_verification')
            THEN COALESCE(setup_draft.company_data->>'nama_perusahaan', setup_draft.company_data->>'company_name', 'Pengajuan Company Premium')
          ELSE NULL
        END AS entity_name,

        CASE
          WHEN a.entity_type IN ('setup_draft', 'setup_draft_verification')
            THEN setup_user.nama

          ELSE NULL
        END AS nama,

        CASE
          WHEN a.entity_type IN ('setup_draft', 'setup_draft_verification')
            THEN setup_user.email

          ELSE NULL
        END AS email,

        CASE
          WHEN a.entity_type IN ('setup_draft', 'setup_draft_verification')
            THEN setup_user.no_hp

          ELSE NULL
        END AS no_hp

      FROM companies.approvals a

      LEFT JOIN core.users u_req
        ON u_req.id = a.requested_by

      LEFT JOIN core.users setup_user
        ON setup_user.id = a.requested_by

      LEFT JOIN companies.setup_drafts setup_draft
        ON setup_draft.id = a.entity_id
        AND a.entity_type IN ('setup_draft', 'setup_draft_verification')

      WHERE ${conditions.join(' AND ')}

      ORDER BY a.created_at DESC
    `;

    const res =
      await this.db.query(
        query,
        params,
      );

    // ========================================================
    // STATS
    //
    // Tidak dipengaruhi filter status/entity_type.
    // ========================================================
    const statsConditions = [
      `approval_stats.company_id = $1`,
      `approval_stats.entity_type NOT IN ('jabatan', 'struktur_posisi', 'company_manpower', 'fund_request', 'employee_request', 'staff_request', 'team_access', 'asset_maintenance', 'company_mutasi', 'anggota_mutasi')`,
    ];
    const statsParams: any[] = [companyId];
    if (isRegionalAdmin) {
      statsConditions.push(`entity_type = 'setup_draft_verification'`);
      const scopeLevel = String(requester.admin_scope_level ?? '').toUpperCase();
      if (scopeLevel !== 'GLOBAL') {
        statsParams.push(scopeLevel);
        statsParams.push(String(requester.admin_province_id ?? ''));
        statsParams.push(String(requester.admin_kabupaten_id ?? ''));
        statsConditions.push(`EXISTS (
          SELECT 1 FROM companies.setup_drafts scoped_draft
          WHERE scoped_draft.id = approval_stats.entity_id
            AND COALESCE(scoped_draft.company_data->>'provinsi_id', scoped_draft.company_data->>'provinceId') = $3::text
            AND ($2::text = 'PROVINCE' OR ($2::text = 'KABUPATEN' AND COALESCE(scoped_draft.company_data->>'kabupaten_id', scoped_draft.company_data->>'regencyId') = $4::text))
        )`);
      }
    }
    const statsRes =
      await this.db.query(
        `
        SELECT
          COUNT(*)::int AS total,

          COUNT(*) FILTER (
            WHERE status = 'pending'
          )::int AS pending,

          COUNT(*) FILTER (
            WHERE status = 'approved'
          )::int AS approved,

          COUNT(*) FILTER (
            WHERE status = 'rejected'
          )::int AS rejected

        FROM companies.approvals approval_stats

        WHERE ${statsConditions.join(' AND ')}
        `,
        statsParams,
      );

    const stats =
      statsRes.rows[0] ?? {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
      };

    return {
      data:
        res.rows,

      stats: {
        pending:
          Number(stats.pending ?? 0,
          ),

        approved:
          Number(
            stats.approved ?? 0,
          ),

        rejected:
          Number(
            stats.rejected ?? 0,
          ),

        total:
          Number(
            stats.total ?? 0,
          ),
      },

      total:
        Number(
          stats.total ?? 0,
        ),
    };
  }

  // ============================================================
  // DETAIL
  // ============================================================
  async detail(
    id: string,
    companyId?: string | null,
    requester?: any,
  ) {
    await this.assertSystemApprovalPermission(requester, "read");
    if (!companyId) {
      throw new ForbiddenException(
        'Company ID tidak ditemukan',
      );
    }

    const res =
      await this.db.query(
        `
        SELECT
          a.*,

          u_req.nama AS requested_by_name,

          u_req.email AS requested_by_email,

          u_app.nama AS approved_by_name,
          u_app.email AS approved_by_email,

          setup_user.nama AS setup_user_name,
          setup_user.email AS setup_user_email,
          setup_user.no_hp AS setup_user_phone,

          CASE
            WHEN a.entity_type IN ('setup_draft', 'setup_draft_verification') THEN jsonb_build_object(
              'id', setup_draft.id,
              'status', setup_draft.status,
              'company_data', COALESCE(setup_draft.company_data, '{}'::jsonb) || jsonb_strip_nulls(jsonb_build_object(
                'provinsi_name', COALESCE(
                  NULLIF(BTRIM(setup_draft.company_data->>'provinsi_name'), ''),
                  NULLIF(BTRIM(setup_draft.company_data->>'provinceName'), ''),
                  (
                    SELECT p.name
                    FROM wilayah.provinsi p
                    WHERE p.id::text = COALESCE(
                      setup_draft.company_data->>'provinsi_id',
                      setup_draft.company_data->>'provinceId'
                    )
                    LIMIT 1
                  )
                ),
                'kabupaten_name', COALESCE(
                  NULLIF(BTRIM(setup_draft.company_data->>'kabupaten_name'), ''),
                  NULLIF(BTRIM(setup_draft.company_data->>'regencyName'), ''),
                  (
                    SELECT k.name
                    FROM wilayah.kabupaten k
                    WHERE k.id::text = COALESCE(
                      setup_draft.company_data->>'kabupaten_id',
                      setup_draft.company_data->>'regencyId'
                    )
                    LIMIT 1
                  )
                )
              )),
              'unit_usaha_data', setup_draft.unit_usaha_data,
              'business_areas', COALESCE((
                SELECT jsonb_object_agg(bu.id::text, bu.nama)
                FROM master.bidang_usaha bu
                WHERE bu.id::text IN (
                  SELECT jsonb_object_keys(COALESCE(setup_draft.unit_usaha_data::jsonb, '{}'::jsonb))
                )
              ), '{}'::jsonb),
              'pricing_data', setup_draft.pricing_data,
              'company_logo', setup_draft.company_logo
            )
            ELSE NULL
          END AS setup_application,

          CASE
            WHEN a.entity_type IN ('setup_draft', 'setup_draft_verification') AND user_verification.id IS NOT NULL THEN jsonb_build_object(
              'id', user_verification.id,
              'full_name_ktp', user_verification.full_name_ktp,
              'nik', user_verification.nik,
              'birth_date', user_verification.birth_date,
              'address_ktp', user_verification.address_ktp,
              'ktp_photo_url', user_verification.ktp_photo_url,
              'selfie_photo_url', user_verification.selfie_photo_url,
              'status', user_verification.status,
              'submitted_at', user_verification.submitted_at
            )
            ELSE NULL
          END AS user_verification

        FROM companies.approvals a

        LEFT JOIN core.users u_req
          ON u_req.id = a.requested_by

        LEFT JOIN core.users u_app
          ON u_app.id = a.approved_by

        LEFT JOIN core.users setup_user
          ON setup_user.id = a.requested_by

        LEFT JOIN companies.setup_drafts setup_draft
          ON setup_draft.id = a.entity_id
          AND a.entity_type IN ('setup_draft', 'setup_draft_verification')

        LEFT JOIN LATERAL (
          SELECT
            uv.id,
            uv.full_name_ktp,
            uv.nik,
            uv.birth_date,
            uv.address_ktp,
            uv.ktp_photo_url,
            uv.selfie_photo_url,
            uv.status,
            uv.submitted_at
          FROM core.user_verifications uv
          WHERE uv.user_id = setup_draft.user_id
          ORDER BY uv.submitted_at DESC, uv.created_at DESC
          LIMIT 1
        ) user_verification ON a.entity_type IN ('setup_draft', 'setup_draft_verification')

        WHERE a.id = $1
          AND a.company_id = $2
          AND a.entity_type NOT IN ('jabatan', 'struktur_posisi', 'company_manpower', 'fund_request', 'employee_request', 'staff_request', 'team_access', 'asset_maintenance', 'company_mutasi', 'anggota_mutasi')
          AND (
            $3::boolean OR (
              a.entity_type = 'setup_draft_verification'
              AND (
                $4::text = 'GLOBAL'
                OR (
                  COALESCE(setup_draft.company_data->>'provinsi_id', setup_draft.company_data->>'provinceId') = $5::text
                  AND ($4::text = 'PROVINCE' OR ($4::text = 'KABUPATEN' AND COALESCE(setup_draft.company_data->>'kabupaten_id', setup_draft.company_data->>'regencyId') = $6::text))
                )
              )
            )
          )

        LIMIT 1
        `,
        [
          id,
          companyId,
          requester?.isSuperAdmin === true || requester?.auth_type !== 'admin',
          String(requester?.admin_scope_level ?? '').toUpperCase(),
          String(requester?.admin_province_id ?? ''),
          String(requester?.admin_kabupaten_id ?? ''),
        ],
      );

    return res.rows[0] ?? null;
  }
}
