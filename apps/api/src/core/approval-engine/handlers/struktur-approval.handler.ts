//=======================================================================
//apps\api\src\core\approval-engine\handlers\struktur-approval.handler.ts
//=======================================================================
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
export class StrukturApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("hr-payroll/jabatan-struktur") ||
      route.endsWith("/hr-payroll/jabatan-struktur/struktur");
  }

  getEntityType(): string {
    return "struktur_posisi";
  }

  async supportsRequest(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<boolean> {
    const rows = await manager.query(
      `SELECT 1 FROM companies.company_struktur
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
      `SELECT
         COALESCE(j.name, 'Jabatan') AS jabatan_name,
         COALESCE(u.unit_name, CONCAT(c.company_name, ' · Kantor Pusat')) AS placement_name
       FROM companies.company_struktur s
       LEFT JOIN companies.company_jabatan j
         ON j.id = s.jabatan_id AND j.company_id = s.company_id
       LEFT JOIN companies.company_units u ON u.unit_uuid = s.unit_id
       LEFT JOIN companies.company c ON c.id = s.company_id
       WHERE s.id = $1::uuid AND s.company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const position = rows?.[0];
    if (!position) return null;
    return `Penempatan ${position.jabatan_name} · ${position.placement_name}`;
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
  ): Promise<void> {
    const rows = await manager.query(
      `SELECT id, jabatan_id
       FROM companies.company_struktur
       WHERE id = $1::uuid AND company_id = $2::uuid
       FOR UPDATE`,
      [request.reference_id, request.company_id],
    );
    const position = rows?.[0];
    if (!position) {
      throw new NotFoundException("Posisi struktur untuk approval ini tidak ditemukan.");
    }

    if (outcome === "approved") {
      const jobRows = await manager.query(
        `SELECT id FROM companies.company_jabatan
         WHERE id = $1::uuid AND company_id = $2::uuid
           AND status = 'approved' AND is_active = TRUE LIMIT 1`,
        [position.jabatan_id, request.company_id],
      );
      if (!jobRows.length) {
        throw new BadRequestException("Struktur hanya dapat disetujui setelah Jabatan terkait aktif.");
      }
    }

    await manager.query(
      `UPDATE companies.company_struktur
       SET is_active = $1, updated_at = NOW()
       WHERE id = $2::uuid AND company_id = $3::uuid`,
      [outcome === "approved", request.reference_id, request.company_id],
    );
  }
}
