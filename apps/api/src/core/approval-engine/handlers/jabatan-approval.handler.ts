//======================================================================
//apps\api\src\core\approval-engine\handlers\jabatan-approval.handler.ts
//======================================================================
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EntityManager } from "typeorm";
import { ApprovalRequest } from "../entities/approval-request.entity";
import {
  ApprovalBusinessHandler,
  ApprovalBusinessOutcome,
  ApprovalRequestDisplayContext,
} from "./approval-business-handler";

@Injectable()
export class JabatanApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("hr-payroll/jabatan-struktur") ||
      route.endsWith("/hr-payroll/jabatan-struktur/jabatan");
  }

  getEntityType(): string {
    return "jabatan";
  }

  async supportsRequest(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<boolean> {
    const rows = await manager.query(
      `SELECT 1 FROM companies.company_jabatan
       WHERE id = $1::uuid AND company_id = $2::uuid LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    return rows.length > 0;
  }

  async getRequestTitle(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<string | null> {
    const rows = await manager.query(
      `SELECT name FROM companies.company_jabatan
       WHERE id = $1::uuid AND company_id = $2::uuid LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    return String(rows?.[0]?.name ?? "").trim() || null;
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
  ): Promise<void> {
    const rows = await manager.query(
      `SELECT id, name
       FROM companies.company_jabatan
       WHERE id = $1::uuid AND company_id = $2::uuid
       FOR UPDATE`,
      [request.reference_id, request.company_id],
    );
    const jabatan = rows?.[0];
    if (!jabatan) {
      throw new NotFoundException("Jabatan untuk approval ini tidak ditemukan.");
    }

    await manager.query(
      `UPDATE companies.company_jabatan
       SET status = CASE WHEN $1 = 'approved' THEN 'approved' ELSE 'draft' END,
           is_active = $2,
           updated_at = NOW()
       WHERE id = $3::uuid AND company_id = $4::uuid`,
      [outcome, outcome === "approved", request.reference_id, request.company_id],
    );

    if (outcome !== "approved") return;

    const scopes = await manager.query(
      `SELECT id FROM core.role_scopes
       WHERE UPPER(TRIM(code)) = 'COMPANY' AND is_active = TRUE LIMIT 1`,
    );
    if (!scopes?.[0]?.id) {
      throw new BadRequestException("Role scope Company tidak ditemukan.");
    }

    await manager.query(
      `INSERT INTO core.company_roles
        (company_id, jabatan_id, name, description, scope_id, is_active)
       VALUES ($1::uuid, $2::uuid, $3, $4, $5::uuid, TRUE)
       ON CONFLICT (company_id, jabatan_id) WHERE jabatan_id IS NOT NULL
       DO UPDATE SET name = EXCLUDED.name,
                     description = EXCLUDED.description,
                     scope_id = EXCLUDED.scope_id,
                     is_active = TRUE,
                     updated_at = NOW()`,
      [
        request.company_id,
        request.reference_id,
        jabatan.name,
        `Role untuk jabatan ${jabatan.name}`,
        scopes[0].id,
      ],
    );
  }
}
