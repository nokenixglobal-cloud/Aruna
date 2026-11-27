//===========================================================================
//apps\api\src\core\approval-engine\handlers\fund-request-approval.handler.ts
//===========================================================================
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
export class FundRequestApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("/keuangan/permintaan-dana");
  }

  getEntityType(): string {
    return "fund_request";
  }

  async getRequestTitle(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<string | null> {
    const rows = await manager.query(
      `SELECT request_number, receiver_name, invoice_number
       FROM finance.fund_requests
       WHERE id = $1::uuid AND company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const request = rows?.[0];
    if (!request) return null;
    return String(
      request.request_number || request.receiver_name || request.invoice_number || "",
    ).trim() || null;
  }

  async validateActor(
    manager: EntityManager,
    request: ApprovalRequest,
    actorUserId: string,
  ): Promise<void> {
    const rows = await manager.query(
      `SELECT fr.requested_by
       FROM finance.fund_requests fr
       WHERE fr.id = $1::uuid AND fr.company_id = $2::uuid
       FOR UPDATE`,
      [request.reference_id, request.company_id],
    );
    const fundRequest = rows?.[0];
    if (!fundRequest) {
      throw new NotFoundException("Permintaan dana untuk approval ini tidak ditemukan.");
    }
    if (String(fundRequest.requested_by) === String(actorUserId)) {
      throw new ForbiddenException("Pengaju tidak dapat menyetujui atau menolak permintaan dananya sendiri.");
    }

  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
    action: ApprovalBusinessActionContext = {},
  ) {
    const approved = outcome === "approved";
    const rows = await manager.query(
      `UPDATE finance.fund_requests
       SET status = $1,
           approved_by = CASE WHEN $2::boolean THEN $3::uuid ELSE approved_by END,
           approved_at = CASE WHEN $2::boolean THEN NOW() ELSE approved_at END,
           rejected_by = CASE WHEN $2::boolean THEN NULL ELSE $3::uuid END,
           rejected_at = CASE WHEN $2::boolean THEN NULL ELSE NOW() END,
           rejection_reason = CASE WHEN $2::boolean THEN NULL ELSE NULLIF(BTRIM($4::text), '') END,
           updated_at = NOW()
       WHERE id = $5::uuid
         AND company_id = $6::uuid
         AND status = 'pending'
       RETURNING id, company_id, status, amount, tax_amount, approved_by,
                 approved_at, rejected_by, rejected_at, rejection_reason`,
      [
        outcome,
        approved,
        action.actor_user_id ?? null,
        action.note ?? null,
        request.reference_id,
        request.company_id,
      ],
    );
    if (!rows?.[0]) {
      throw new ForbiddenException("Permintaan dana tidak lagi menunggu persetujuan.");
    }
    return rows[0];
  }
}
