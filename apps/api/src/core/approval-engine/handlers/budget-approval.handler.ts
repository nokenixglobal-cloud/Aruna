//======================================================================
// apps/api/src/core/approval-engine/handlers/budget-approval.handler.ts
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
export class BudgetApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("/keuangan/anggaran");
  }

  getEntityType(): string {
    return "budget";
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
  ): Promise<unknown> {
    if (outcome === "rejected") return;
    return this.approve(manager, request);
  }

  async getRequestTitle(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<string | null> {
    const rows = await manager.query(
      `SELECT name, period_month, period_year
       FROM finance.budgets
       WHERE id = $1::uuid AND company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const budget = rows?.[0];
    if (!budget) return null;
    if (String(budget.name ?? "").trim()) return String(budget.name).trim();

    const monthNames = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember",
    ];
    const month = monthNames[Number(budget.period_month) - 1] ?? "";
    return `Anggaran ${month} ${budget.period_year}`.trim();
  }

  async approve(manager: EntityManager, request: ApprovalRequest) {
    const menuRows = await manager.query(
      `SELECT LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) AS route
       FROM core.menus WHERE id = $1::uuid LIMIT 1`,
      [request.menu_id],
    );
    const route = String(menuRows?.[0]?.route ?? "");
    if (!route.endsWith("/keuangan/anggaran")) return;

    const budgetRows = await manager.query(
      `SELECT id, company_id, accounting_period_id, status, is_revision, parent_budget_id
       FROM finance.budgets
       WHERE id = $1::uuid AND company_id = $2::uuid
       FOR UPDATE`,
      [request.reference_id, request.company_id],
    );
    const budget = budgetRows?.[0];
    if (!budget) {
      throw new NotFoundException("Anggaran untuk approval ini tidak ditemukan.");
    }
    if (budget.status === "active") return;
    if (budget.status !== "draft") {
      throw new BadRequestException(`Anggaran berstatus ${budget.status} tidak dapat diaktifkan.`);
    }

    const periodRows = await manager.query(
      `SELECT status FROM settings.accounting_periods
       WHERE id = $1::uuid AND company_id = $2::uuid
       FOR UPDATE`,
      [budget.accounting_period_id, request.company_id],
    );
    if (!periodRows.length || !["open", "prepared"].includes(periodRows[0].status)) {
      throw new BadRequestException("Periode anggaran sudah tidak dapat diaktifkan.");
    }

    const totalRows = await manager.query(
      `SELECT COALESCE(SUM(bi.budget_amount), 0) AS total
       FROM finance.budget_items bi WHERE bi.budget_id = $1::uuid`,
      [budget.id],
    );
    if (Number(totalRows?.[0]?.total ?? 0) <= 0) {
      throw new BadRequestException("Total anggaran harus lebih besar dari 0.");
    }

    const conflicts = await manager.query(
      `SELECT active.id, active.parent_budget_id
       FROM finance.budgets active
       INNER JOIN finance.budget_allocations active_allocation ON active_allocation.budget_id = active.id
       INNER JOIN finance.budget_allocations candidate_allocation
         ON CASE
              WHEN candidate_allocation.company_unit_uuid IS NOT NULL
                THEN 'unit:' || candidate_allocation.company_unit_uuid::text
              ELSE 'named:' || LOWER(BTRIM(COALESCE(candidate_allocation.name, '')))
            END
          = CASE
              WHEN active_allocation.company_unit_uuid IS NOT NULL
                THEN 'unit:' || active_allocation.company_unit_uuid::text
              ELSE 'named:' || LOWER(BTRIM(COALESCE(active_allocation.name, '')))
            END
       WHERE active.company_id = $1::uuid
         AND active.accounting_period_id = $2::uuid
         AND active.status IN ('active', 'prepared')
         AND active.id <> $3::uuid
         AND candidate_allocation.budget_id = $3::uuid
       FOR UPDATE OF active`,
      [request.company_id, budget.accounting_period_id, budget.id],
    );

    const predecessorIds: string[] = [];
    if (budget.is_revision && budget.parent_budget_id) {
      const uniqueConflicts = new Map<string, any>();
      for (const row of conflicts) uniqueConflicts.set(String(row.id), row);
      for (const row of uniqueConflicts.values()) {
        if (row.id !== budget.parent_budget_id && row.parent_budget_id !== budget.parent_budget_id) {
          throw new BadRequestException("Alokasi revisi sudah digunakan oleh anggaran aktif lain.");
        }
        predecessorIds.push(row.id);
      }
    } else if (conflicts.length) {
      throw new BadRequestException("Alokasi ini sudah memiliki anggaran aktif pada periode tersebut.");
    }

    if (predecessorIds.length) {
      await manager.query(
        `UPDATE finance.budgets SET status = 'revised', is_revision = TRUE
         WHERE company_id = $1::uuid AND id = ANY($2::uuid[])`,
        [request.company_id, predecessorIds],
      );
    }

    await manager.query(
      `UPDATE finance.budgets SET status = 'active', total_budget = $1
       WHERE id = $2::uuid AND company_id = $3::uuid`,
      [Number(totalRows[0].total), budget.id, request.company_id],
    );
  }
}
