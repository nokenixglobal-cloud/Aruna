//=============================================================================
//apps\api\src\core\approval-engine\handlers\company-mutasi-approval.handler.ts
//=============================================================================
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
export class CompanyMutasiApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("/hr-payroll/mutasi-karyawan");
  }

  getEntityType(): string {
    return "company_mutasi";
  }

  async getRequestTitle(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<string | null> {
    const rows = await manager.query(
      `SELECT mp.nama, old_job.name AS old_job_name, new_job.name AS new_job_name,
              CASE WHEN mutation.penempatan_type = 'unit' THEN new_unit.unit_name ELSE company.company_name END AS new_placement
       FROM companies.company_mutasi mutation
       INNER JOIN companies.company_manpower mp
         ON mp.id = mutation.manpower_id AND mp.company_id = mutation.company_id
       LEFT JOIN companies.company_jabatan old_job
         ON old_job.id = mp.jabatan_id AND old_job.company_id = mp.company_id
       LEFT JOIN companies.company_jabatan new_job
         ON new_job.id = mutation.jabatan_id AND new_job.company_id = mutation.company_id
       LEFT JOIN companies.company_units new_unit
         ON new_unit.unit_uuid = mutation.unit_usaha_id AND new_unit.company_id = mutation.company_id
       LEFT JOIN companies.company company ON company.id = mutation.company_id
       WHERE mutation.id = $1::uuid AND mutation.company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const row = rows?.[0];
    if (!row) return null;
    return ["Mutasi", row.nama, row.old_job_name && row.new_job_name ? `${row.old_job_name} → ${row.new_job_name}` : row.new_job_name, row.new_placement]
      .filter(Boolean)
      .join(" · ");
  }

  async getRequestDetails(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<Record<string, unknown> | null> {
    const rows = await manager.query(
      `SELECT mutation.id, mutation.company_id, mutation.manpower_id, mutation.jabatan_id,
              mutation.unit_usaha_id, mutation.penempatan_type, mutation.alasan,
              mutation.status, mutation.created_at,
              mp.nama AS employee_name, mp.email,
              mp.jabatan_id AS old_jabatan_id, mp.unit_usaha_id AS old_unit_usaha_id,
              mp.penempatan_type AS old_penempatan_type,
              old_job.name AS old_position_name, new_job.name AS new_position_name,
              CASE WHEN mp.penempatan_type = 'unit' THEN old_unit.unit_name ELSE company.company_name END AS old_placement_name,
              CASE WHEN mutation.penempatan_type = 'unit' THEN new_unit.unit_name ELSE company.company_name END AS new_placement_name
       FROM companies.company_mutasi mutation
       INNER JOIN companies.company_manpower mp
         ON mp.id = mutation.manpower_id AND mp.company_id = mutation.company_id
       LEFT JOIN companies.company_jabatan old_job
         ON old_job.id = mp.jabatan_id AND old_job.company_id = mp.company_id
       LEFT JOIN companies.company_jabatan new_job
         ON new_job.id = mutation.jabatan_id AND new_job.company_id = mutation.company_id
       LEFT JOIN companies.company_units old_unit
         ON old_unit.unit_uuid = mp.unit_usaha_id AND old_unit.company_id = mutation.company_id
       LEFT JOIN companies.company_units new_unit
         ON new_unit.unit_uuid = mutation.unit_usaha_id AND new_unit.company_id = mutation.company_id
       LEFT JOIN companies.company company ON company.id = mutation.company_id
       WHERE mutation.id = $1::uuid AND mutation.company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const row = rows?.[0];
    if (!row) return null;
    return {
      id: String(row.id),
      manpower_id: String(row.manpower_id),
      employee_name: row.employee_name,
      email: row.email ?? null,
      old_jabatan_id: row.old_jabatan_id ? String(row.old_jabatan_id) : null,
      old_position_name: row.old_position_name ?? null,
      new_jabatan_id: String(row.jabatan_id),
      new_position_name: row.new_position_name ?? null,
      old_unit_usaha_id: row.old_unit_usaha_id ? String(row.old_unit_usaha_id) : null,
      new_unit_usaha_id: row.unit_usaha_id ? String(row.unit_usaha_id) : null,
      old_penempatan_type: row.old_penempatan_type ?? null,
      new_penempatan_type: row.penempatan_type,
      old_placement_name: row.old_placement_name ?? null,
      new_placement_name: row.new_placement_name ?? null,
      alasan: row.alasan ?? null,
      status: row.status,
      created_at: row.created_at,
    };
  }

  async validateActor(manager: EntityManager, request: ApprovalRequest, actorUserId: string): Promise<void> {
    const rows = await manager.query(
      `SELECT mutation.status, mutation.manpower_id, mp.employment_status
       FROM companies.company_mutasi mutation
       INNER JOIN companies.company_manpower mp
         ON mp.id = mutation.manpower_id AND mp.company_id = mutation.company_id
       WHERE mutation.id = $1::uuid AND mutation.company_id = $2::uuid
       FOR UPDATE OF mutation, mp`,
      [request.reference_id, request.company_id],
    );
    const mutation = rows?.[0];
    if (!mutation) throw new NotFoundException("Pengajuan mutasi karyawan tidak ditemukan.");
    if (String(request.requester_id ?? "") === String(actorUserId)) {
      throw new ForbiddenException("Pengaju tidak dapat menyetujui atau menolak pengajuannya sendiri.");
    }
    if (mutation.status !== "pending") {
      throw new BadRequestException("Pengajuan mutasi tidak lagi menunggu persetujuan.");
    }
    if (mutation.employment_status !== "active") {
      throw new BadRequestException("Mutasi tidak dapat disetujui karena karyawan sudah tidak aktif.");
    }
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
    _action: ApprovalBusinessActionContext = {},
  ) {
    const rows = await manager.query(
      `SELECT mutation.id, mutation.manpower_id, mutation.jabatan_id,
              mutation.unit_usaha_id, mutation.penempatan_type, mutation.status,
              mp.employment_status
       FROM companies.company_mutasi mutation
       INNER JOIN companies.company_manpower mp
         ON mp.id = mutation.manpower_id AND mp.company_id = mutation.company_id
       WHERE mutation.id = $1::uuid AND mutation.company_id = $2::uuid
       FOR UPDATE OF mutation, mp`,
      [request.reference_id, request.company_id],
    );
    const mutation = rows?.[0];
    if (!mutation || mutation.status !== "pending") {
      throw new BadRequestException("Pengajuan mutasi tidak lagi menunggu persetujuan.");
    }

    if (outcome === "rejected") {
      const rejected = await manager.query(
        `UPDATE companies.company_mutasi
         SET status = 'rejected', updated_at = NOW()
         WHERE id = $1::uuid AND company_id = $2::uuid AND status = 'pending'
         RETURNING id, company_id, status`,
        [request.reference_id, request.company_id],
      );
      if (!rejected?.[0]) throw new BadRequestException("Status pengajuan mutasi gagal diperbarui.");
      return rejected[0];
    }

    if (mutation.employment_status !== "active") {
      throw new BadRequestException("Mutasi tidak dapat disetujui karena karyawan sudah tidak aktif.");
    }
    const jobRows = await manager.query(
      `SELECT id FROM companies.company_jabatan
       WHERE id = $1::uuid AND company_id = $2::uuid AND is_active = TRUE
       LIMIT 1`,
      [mutation.jabatan_id, request.company_id],
    );
    if (!jobRows.length) throw new BadRequestException("Jabatan tujuan sudah tidak aktif atau bukan milik Company ini.");

    let targetUnitId: string | null = null;
    if (mutation.penempatan_type === "unit") {
      const unitRows = await manager.query(
        `SELECT unit_uuid FROM companies.company_units
         WHERE unit_uuid = $1::uuid AND company_id = $2::uuid AND is_active = TRUE
         LIMIT 1`,
        [mutation.unit_usaha_id, request.company_id],
      );
      if (!unitRows.length) throw new BadRequestException("Unit tujuan sudah tidak tersedia pada Company ini.");
      targetUnitId = String(unitRows[0].unit_uuid);
    }

    const placementRows = await manager.query(
      `SELECT 1
       FROM companies.company_struktur
       WHERE company_id = $1::uuid
         AND jabatan_id = $2::uuid
         AND unit_id IS NOT DISTINCT FROM $3::uuid
         AND is_active = TRUE
       LIMIT 1`,
      [request.company_id, mutation.jabatan_id, targetUnitId],
    );
    if (!placementRows.length) {
      throw new BadRequestException("Jabatan tujuan sudah tidak tersedia pada penempatan yang dipilih.");
    }

    const positionUpdated = await manager.query(
      `UPDATE companies.company_manpower
       SET jabatan_id = $1::uuid, unit_usaha_id = $2::uuid,
           penempatan_type = $3, updated_at = NOW()
       WHERE id = $4::uuid AND company_id = $5::uuid
         AND status = 'approved' AND employment_status = 'active'
       RETURNING id`,
      [mutation.jabatan_id, targetUnitId, mutation.penempatan_type, mutation.manpower_id, request.company_id],
    );
    if (!positionUpdated?.[0]) throw new BadRequestException("Data karyawan tidak dapat diperbarui ke jabatan dan penempatan tujuan.");

    const approved = await manager.query(
      `UPDATE companies.company_mutasi
       SET status = 'approved', updated_at = NOW()
       WHERE id = $1::uuid AND company_id = $2::uuid AND status = 'pending'
       RETURNING id, company_id, manpower_id, jabatan_id, unit_usaha_id, penempatan_type, status`,
      [request.reference_id, request.company_id],
    );
    if (!approved?.[0]) throw new BadRequestException("Status pengajuan mutasi gagal diperbarui.");
    return approved[0];
  }
}
