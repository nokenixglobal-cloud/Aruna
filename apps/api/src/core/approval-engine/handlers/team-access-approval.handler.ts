//==========================================================================
//apps\api\src\core\approval-engine\handlers\team-access-approval.handler.ts
//==========================================================================
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { ApprovalRequest } from "../entities/approval-request.entity";
import {
  ApprovalBusinessActionContext,
  ApprovalBusinessHandler,
  ApprovalBusinessOutcome,
  ApprovalRequestDisplayContext,
} from "./approval-business-handler";

@Injectable()
export class TeamAccessApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("/pengaturan/team-access");
  }

  getEntityType(): string {
    return "team_access";
  }

  async getRequestTitle(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<string | null> {
    const rows = await manager.query(
      `SELECT r.action, mp.nama, cr.name AS role_name
       FROM companies.company_team_access_requests r
       INNER JOIN companies.company_manpower mp ON mp.id = r.manpower_id AND mp.company_id = r.company_id
       LEFT JOIN core.company_roles cr ON cr.id = r.company_role_id AND cr.company_id = r.company_id
       WHERE r.id = $1::uuid AND r.company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const row = rows?.[0];
    if (!row) return null;
    const action = row.action === "create" ? "Pemberian akses" : "Perubahan akses";
    return [action, row.nama, row.role_name].filter(Boolean).join(" · ");
  }

  async getRequestDetails(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<Record<string, any> | null> {
    const rows = await manager.query(
      `SELECT r.id, r.action, r.status, r.manpower_id, r.company_role_id,
              r.permissions, r.created_at, mp.nama AS manpower_name, mp.email,
              mp.user_id, mp.jabatan_id, cj.name AS jabatan_name, cr.name AS company_role_name
       FROM companies.company_team_access_requests r
       INNER JOIN companies.company_manpower mp ON mp.id = r.manpower_id AND mp.company_id = r.company_id
       LEFT JOIN companies.company_jabatan cj ON cj.id = mp.jabatan_id AND cj.company_id = r.company_id
       LEFT JOIN core.company_roles cr ON cr.id = r.company_role_id AND cr.company_id = r.company_id
       WHERE r.id = $1::uuid AND r.company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const row = rows?.[0];
    if (!row) return null;

    const permissions = this.normalizePermissions(row.permissions);
    const units = await Promise.all(permissions.units.map(async (unit) => {
      const unitRows = await manager.query(
        `SELECT unit_name FROM companies.company_units
         WHERE unit_uuid = $1::uuid AND company_id = $2::uuid LIMIT 1`,
        [unit.unit_id, context.company_id],
      );
      return { ...unit, unit_name: unitRows?.[0]?.unit_name ?? "Unit Usaha" };
    }));

    return {
      id: String(row.id),
      action: row.action,
      status: row.status,
      manpower_id: String(row.manpower_id),
      manpower_name: row.manpower_name,
      email: row.email,
      jabatan_name: row.jabatan_name,
      company_role_id: String(row.company_role_id),
      company_role_name: row.company_role_name,
      permissions: { company: permissions.company, units },
      created_at: row.created_at,
    };
  }

  async validateActor(manager: EntityManager, request: ApprovalRequest, actorUserId: string): Promise<void> {
    const rows = await manager.query(
      `SELECT requested_by, status
       FROM companies.company_team_access_requests
       WHERE id = $1::uuid AND company_id = $2::uuid
       FOR UPDATE`,
      [request.reference_id, request.company_id],
    );
    const accessRequest = rows?.[0];
    if (!accessRequest) throw new NotFoundException("Permintaan Akses Tim tidak ditemukan.");
    if (String(accessRequest.requested_by) === String(actorUserId)) {
      throw new ForbiddenException("Pengaju tidak dapat menyetujui atau menolak permintaannya sendiri.");
    }
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
    action: ApprovalBusinessActionContext = {},
  ) {
    if (outcome === "rejected") {
      const rows = await manager.query(
        `UPDATE companies.company_team_access_requests
         SET status = 'rejected', reviewed_by = $1::uuid, reviewed_at = NOW(),
             review_note = NULLIF(BTRIM($2::text), ''), updated_at = NOW()
         WHERE id = $3::uuid AND company_id = $4::uuid AND status = 'pending'
         RETURNING id, manpower_id, status`,
        [action.actor_user_id ?? null, action.note ?? null, request.reference_id, request.company_id],
      );
      if (!rows?.[0]) throw new ForbiddenException("Permintaan Akses Tim tidak lagi menunggu persetujuan.");
      return rows[0];
    }

    const requestRows = await manager.query(
      `SELECT r.*, mp.user_id, mp.penempatan_type, mp.unit_usaha_id, mp.jabatan_id
       FROM companies.company_team_access_requests r
       INNER JOIN companies.company_manpower mp ON mp.id = r.manpower_id AND mp.company_id = r.company_id
       WHERE r.id = $1::uuid AND r.company_id = $2::uuid
         AND r.status = 'pending' AND mp.status = 'approved' AND mp.employment_status = 'active'
       FOR UPDATE OF r, mp`,
      [request.reference_id, request.company_id],
    );
    const accessRequest = requestRows?.[0];
    if (!accessRequest?.user_id) throw new BadRequestException("Permintaan Akses Tim tidak ditemukan atau sudah diproses.");

    const roleRows = await manager.query(
      `SELECT cr.id
       FROM core.company_roles cr
       INNER JOIN core.role_scopes rs ON rs.id = cr.scope_id AND rs.is_active = TRUE
       INNER JOIN companies.company_jabatan cj ON cj.company_id = cr.company_id
       WHERE cr.id = $1::uuid AND cr.company_id = $2::uuid AND cr.is_active = TRUE
         AND UPPER(TRIM(rs.code)) = 'COMPANY'
         AND cj.id = $3::uuid
         AND (cr.jabatan_id = $3::uuid OR
              (cr.jabatan_id IS NULL AND LOWER(TRIM(cr.name)) = LOWER(TRIM(cj.name))))
       LIMIT 1`,
      [accessRequest.company_role_id, request.company_id, accessRequest.jabatan_id],
    );
    if (!roleRows.length) throw new BadRequestException("Role Company pada permintaan sudah tidak aktif atau tidak valid.");

    const userRows = await manager.query(
      `SELECT id FROM core.users WHERE id = $1::uuid AND company_id = $2::uuid AND tenant_id IS NULL LIMIT 1`,
      [accessRequest.user_id, request.company_id],
    );
    if (!userRows.length) throw new BadRequestException("Akun karyawan tidak lagi terikat pada Company ini.");

    let unitUuid: string | null = null;
    if (String(accessRequest.penempatan_type ?? "").toLowerCase() === "unit") {
      const unitRows = await manager.query(
        `SELECT unit_uuid FROM companies.company_units WHERE unit_uuid = $1::uuid AND company_id = $2::uuid LIMIT 1`,
        [accessRequest.unit_usaha_id, request.company_id],
      );
      if (!unitRows.length) throw new BadRequestException("Unit manpower tidak lagi valid untuk Company ini.");
      unitUuid = String(unitRows[0].unit_uuid);
    }

    const userId = String(accessRequest.user_id);
    await manager.query(
      `DELETE FROM core.user_roles
       WHERE user_id = $1::uuid
         AND company_role_id IN (SELECT id FROM core.company_roles WHERE company_id = $2::uuid)`,
      [userId, request.company_id],
    );
    await manager.query(
      `INSERT INTO core.user_roles (user_id, company_role_id, tenant_id, unit_uuid)
       VALUES ($1::uuid, $2::uuid, NULL, $3::uuid)
       ON CONFLICT DO NOTHING`,
      [userId, accessRequest.company_role_id, unitUuid],
    );

    const permissions = this.normalizePermissions(accessRequest.permissions);
    await manager.query(`DELETE FROM core.user_permissions WHERE user_id = $1::uuid`, [userId]);
    await manager.query(
      `DELETE FROM core.user_unit_permissions WHERE user_id = $1::uuid AND company_id = $2::uuid`,
      [userId, request.company_id],
    );
    await manager.query(
      `INSERT INTO core.user_permissions (user_id, permission_id)
       SELECT $1::uuid, p.id
       FROM core.permissions p
       INNER JOIN (
         SELECT DISTINCT TRIM(value) AS feature_key
         FROM jsonb_array_elements_text(COALESCE($2::jsonb, '[]'::jsonb)) AS requested_values(value)
       ) requested ON requested.feature_key = p.feature_key
       WHERE p.is_active = TRUE
       ON CONFLICT DO NOTHING`,
      [userId, JSON.stringify(permissions.company)],
    );

    for (const unit of permissions.units) {
      const unitRows = await manager.query(
        `SELECT 1 FROM companies.company_units WHERE unit_uuid = $1::uuid AND company_id = $2::uuid LIMIT 1`,
        [unit.unit_id, request.company_id],
      );
      if (!unitRows.length) throw new BadRequestException("Unit izin menu tidak termasuk Company ini.");
      if (!unit.permission_keys.length) continue;
      await manager.query(
        `INSERT INTO core.user_unit_permissions (user_id, company_id, unit_uuid, permission_id)
         SELECT $1::uuid, $2::uuid, $3::uuid, p.id
         FROM core.permissions p
         WHERE p.is_active = TRUE AND p.feature_key = ANY($4::text[])
         ON CONFLICT DO NOTHING`,
        [userId, request.company_id, unit.unit_id, unit.permission_keys],
      );
    }

    const updatedRows = await manager.query(
      `UPDATE companies.company_team_access_requests
       SET status = 'approved', reviewed_by = $1::uuid, reviewed_at = NOW(),
           review_note = NULLIF(BTRIM($2::text), ''), updated_at = NOW()
       WHERE id = $3::uuid AND company_id = $4::uuid AND status = 'pending'
       RETURNING id, manpower_id, status`,
      [action.actor_user_id ?? null, action.note ?? null, request.reference_id, request.company_id],
    );
    if (!updatedRows?.[0]) throw new ForbiddenException("Permintaan Akses Tim tidak lagi menunggu persetujuan.");
    return { ...updatedRows[0], user_id: userId, company_role_id: String(accessRequest.company_role_id) };
  }

  private normalizePermissions(value: any): { company: string[]; units: Array<{ unit_id: string; permission_keys: string[] }> } {
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    if (Array.isArray(parsed)) return { company: parsed.map(String), units: [] };
    const company = Array.isArray(parsed?.company) ? parsed.company.map(String) : [];
    const rawUnits = parsed?.units;
    const units = Array.isArray(rawUnits)
      ? rawUnits.map((unit: any) => ({
          unit_id: String(unit?.unit_id ?? ""),
          permission_keys: Array.isArray(unit?.permission_keys) ? unit.permission_keys.map(String) : [],
        })).filter((unit: any) => unit.unit_id)
      : Object.entries(rawUnits ?? {}).map(([unit_id, permissionKeys]) => ({
          unit_id,
          permission_keys: Array.isArray(permissionKeys) ? permissionKeys.map(String) : [],
        }));
    return { company, units };
  }
}
