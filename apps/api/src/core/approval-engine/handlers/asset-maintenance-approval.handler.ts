//================================================================================
//apps\api\src\core\approval-engine\handlers\asset-maintenance-approval.handler.ts
//================================================================================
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
export class AssetMaintenanceApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("/assets/perawatan");
  }

  getEntityType(): string {
    return "asset_maintenance";
  }

  async getRequestTitle(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<string | null> {
    const rows = await manager.query(
      `SELECT maintenance.title, asset.nama_aset
       FROM assets.asset_maintenance maintenance
       INNER JOIN assets.company_assets asset
         ON asset.id = maintenance.asset_id AND asset.company_id = maintenance.company_id
       WHERE maintenance.id = $1::uuid AND maintenance.company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const row = rows?.[0];
    if (!row) return null;
    return [row.title, row.nama_aset].filter(Boolean).join(" · ") || null;
  }

  async getRequestDetails(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<Record<string, unknown> | null> {
    const rows = await manager.query(
      `SELECT maintenance.id, maintenance.asset_id, maintenance.maintenance_type,
              maintenance.title, maintenance.description, maintenance.scheduled_date,
              maintenance.assigned_to, maintenance.estimated_cost, maintenance.status,
              maintenance.created_by, maintenance.created_at,
              asset.nama_aset, category.name AS category_name
       FROM assets.asset_maintenance maintenance
       INNER JOIN assets.company_assets asset
         ON asset.id = maintenance.asset_id AND asset.company_id = maintenance.company_id
       LEFT JOIN assets.asset_categories category
         ON category.id = asset.kategori_id
       WHERE maintenance.id = $1::uuid AND maintenance.company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const row = rows?.[0];
    if (!row) return null;
    return {
      id: String(row.id),
      asset_id: String(row.asset_id),
      asset_name: row.nama_aset,
      asset_category: row.category_name ?? null,
      maintenance_type: row.maintenance_type,
      title: row.title,
      description: row.description ?? null,
      scheduled_date: row.scheduled_date,
      assigned_to: row.assigned_to ?? null,
      estimated_cost: row.estimated_cost,
      status: row.status,
      created_by: row.created_by ? String(row.created_by) : null,
      created_at: row.created_at,
    };
  }

  async validateActor(manager: EntityManager, request: ApprovalRequest, actorUserId: string): Promise<void> {
    const rows = await manager.query(
      `SELECT created_by, status
       FROM assets.asset_maintenance
       WHERE id = $1::uuid AND company_id = $2::uuid
       FOR UPDATE`,
      [request.reference_id, request.company_id],
    );
    const maintenance = rows?.[0];
    if (!maintenance) throw new NotFoundException("Pengajuan perawatan aset tidak ditemukan.");
    if (String(maintenance.created_by ?? "") === String(actorUserId)) {
      throw new ForbiddenException("Pengaju tidak dapat menyetujui atau menolak pengajuannya sendiri.");
    }
    if (maintenance.status !== "pending_approval") {
      throw new BadRequestException("Pengajuan perawatan tidak lagi menunggu persetujuan.");
    }
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
    action: ApprovalBusinessActionContext = {},
  ) {
    const isApproved = outcome === "approved";
    // Direct processing (approval disabled in configuration) schedules the job;
    // an approval decision records the explicit approved status.
    const nextStatus = isApproved
      ? action.actor_user_id ? "approved" : "scheduled"
      : "rejected";
    const rows = await manager.query(
      `UPDATE assets.asset_maintenance
       SET status = $1,
           approved_by = CASE WHEN $2::boolean THEN $3::uuid ELSE approved_by END,
           updated_at = NOW()
       WHERE id = $4::uuid AND company_id = $5::uuid AND status = $6
       RETURNING id, company_id, asset_id, status, approved_by`,
      [
        nextStatus,
        isApproved && Boolean(action.actor_user_id),
        action.actor_user_id ?? null,
        request.reference_id,
        request.company_id,
        action.actor_user_id ? "pending_approval" : "draft",
      ],
    );
    if (!rows?.[0]) {
      throw new BadRequestException("Pengajuan perawatan tidak lagi tersedia untuk diproses.");
    }
    return rows[0];
  }
}
