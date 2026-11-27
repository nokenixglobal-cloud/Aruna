//===============================================================================
//apps\api\src\core\approval-engine\handlers\employee-request-approval.handler.ts
//===============================================================================
import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { ApprovalRequest } from "../entities/approval-request.entity";
import {
  ApprovalBusinessActionContext,
  ApprovalBusinessHandler,
  ApprovalBusinessOutcome,
  ApprovalRequestDisplayContext,
} from "./approval-business-handler";

@Injectable()
export class EmployeeRequestApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("/hr-payroll/absensi-cuti");
  }

  getEntityType(): string {
    return "employee_request";
  }

  async getRequestTitle(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<string | null> {
    const rows = await manager.query(
      `SELECT er.request_type, er.request_date, mp.nama
       FROM companies.company_employee_requests er
       INNER JOIN companies.company_manpower mp ON mp.id = er.manpower_id
       WHERE er.id = $1::uuid AND er.company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const request = rows?.[0];
    if (!request) return null;

    const type = String(request.request_type ?? "Pengajuan");
    const date = request.request_date
      ? new Date(`${String(request.request_date).slice(0, 10)}T00:00:00`).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "";
    return [type, request.nama, date].filter(Boolean).join(" · ");
  }

  async validateActor(
    manager: EntityManager,
    request: ApprovalRequest,
    actorUserId: string,
  ): Promise<void> {
    const rows = await manager.query(
      `SELECT created_by
       FROM companies.company_employee_requests
       WHERE id = $1::uuid AND company_id = $2::uuid
       FOR UPDATE`,
      [request.reference_id, request.company_id],
    );
    if (!rows?.[0]) {
      throw new NotFoundException("Pengajuan karyawan tidak ditemukan.");
    }
    if (String(rows[0].created_by ?? "") === String(actorUserId)) {
      throw new ForbiddenException("Pengaju tidak dapat menyetujui atau menolak pengajuannya sendiri.");
    }
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
    action: ApprovalBusinessActionContext = {},
  ) {
    const rows = await manager.query(
      `UPDATE companies.company_employee_requests
       SET approval_status = $1,
           updated_by = $2::uuid,
           updated_at = NOW()
       WHERE id = $3::uuid
         AND company_id = $4::uuid
         AND deleted_at IS NULL
         AND approval_status = 'pending'
       RETURNING id, company_id, manpower_id, request_type, approval_status, updated_at`,
      [outcome, action.actor_user_id ?? null, request.reference_id, request.company_id],
    );
    if (!rows?.[0]) {
      throw new ForbiddenException("Pengajuan karyawan tidak lagi menunggu persetujuan.");
    }
    return rows[0];
  }
}
