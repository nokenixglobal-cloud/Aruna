import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { ApprovalRequest } from "../entities/approval-request.entity";
import {
  ApprovalBusinessActionContext,
  ApprovalBusinessHandler,
  ApprovalBusinessOutcome,
  ApprovalRequestDisplayContext,
} from "./approval-business-handler";
import { postExpenseRecord } from "../../../company/accounting/expense-records/expense-record-posting";

@Injectable()
export class ExpenseApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("/keuangan/pengeluaran");
  }

  getEntityType(): string {
    return "expense_record";
  }

  async getRequestTitle(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<string | null> {
    const rows = await manager.query(
      `SELECT COALESCE(NULLIF(BTRIM(reference_no), ''), NULLIF(BTRIM(description), ''), 'Pengeluaran') AS title
       FROM finance.expense_records
       WHERE id = $1::uuid AND company_id = $2::uuid LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    return rows[0]?.title ?? null;
  }

  async getRequestDetails(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<Record<string, unknown> | null> {
    const rows = await manager.query(
      `SELECT er.id, er.date, er.reference_no, er.description, er.amount,
              er.approval_status, ec.name AS category_name, et.name AS type_name,
              ca.account_name AS cash_account_name, pm.name AS payment_method_name
       FROM finance.expense_records er
       LEFT JOIN finance.expense_categories ec ON ec.id = er.expense_category_id
       LEFT JOIN finance.expense_types et ON et.id = er.expense_type_id
       LEFT JOIN finance.cash_accounts ca ON ca.id = er.cash_account_id
       LEFT JOIN finance.payment_methods pm ON pm.code = er.payment_method_code AND pm.company_id = er.company_id
       WHERE er.id = $1::uuid AND er.company_id = $2::uuid LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const row = rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      title: row.reference_no || row.description || "Pengeluaran",
      date: row.date,
      reference_no: row.reference_no ?? null,
      description: row.description ?? null,
      amount: Number(row.amount ?? 0),
      category: row.category_name ?? null,
      type: row.type_name ?? null,
      cash_account: row.cash_account_name ?? null,
      payment_method: row.payment_method_name ?? null,
      status: row.approval_status,
    };
  }

  async validateActor(manager: EntityManager, request: ApprovalRequest, actorUserId: string): Promise<void> {
    const rows = await manager.query(
      `SELECT user_id, amount, approval_status
       FROM finance.expense_records
       WHERE id = $1::uuid AND company_id = $2::uuid FOR UPDATE`,
      [request.reference_id, request.company_id],
    );
    const expense = rows[0];
    if (!expense) throw new NotFoundException("Pengajuan pengeluaran tidak ditemukan.");
    if (String(expense.user_id ?? "") === String(actorUserId)) {
      throw new ForbiddenException("Pengaju tidak dapat menyetujui atau menolak pengajuannya sendiri.");
    }
    if (expense.approval_status !== "pending") {
      throw new BadRequestException("Pengajuan pengeluaran tidak lagi menunggu persetujuan.");
    }

    const eligible = await manager.query(
      `SELECT 1
       FROM companies.approval_request_steps step
       INNER JOIN core.user_roles ur
         ON ur.company_role_id = step.company_role_id AND ur.user_id = $1::uuid
       INNER JOIN core.company_roles cr
         ON cr.id = step.company_role_id AND cr.company_id = $3::uuid
       INNER JOIN finance.limit_approvals la
         ON la.role_id = cr.id AND la.company_id = cr.company_id
       WHERE step.approval_request_id = $2::uuid
         AND step.status = 'pending'
         AND step.step_order = (
           SELECT MIN(pending_step.step_order)
           FROM companies.approval_request_steps pending_step
           WHERE pending_step.approval_request_id = step.approval_request_id
             AND pending_step.status = 'pending'
         )
         AND cr.is_active = TRUE AND la.is_active = TRUE
         AND la.nominal >= $4::numeric
       LIMIT 1`,
      [actorUserId, request.id, request.company_id, expense.amount],
    );
    if (!eligible.length) {
      throw new ForbiddenException("Jabatan Company Anda tidak memiliki limit Pengeluaran yang mencukupi.");
    }
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
    action: ApprovalBusinessActionContext = {},
  ): Promise<unknown> {
    const rows = await manager.query(
      `SELECT id, company_id, user_id, expense_category_id, expense_type_id,
              cash_account_id, amount, description, date, budget_item_id, approval_status
       FROM finance.expense_records
       WHERE id = $1::uuid AND company_id = $2::uuid FOR UPDATE`,
      [request.reference_id, request.company_id],
    );
    const expense = rows[0];
    if (!expense) throw new NotFoundException("Data pengeluaran tidak ditemukan.");
    if (expense.approval_status !== "pending") {
      throw new BadRequestException("Data pengeluaran tidak lagi menunggu persetujuan.");
    }

    if (outcome === "rejected") {
      const rejected = await manager.query(
        `UPDATE finance.expense_records
         SET approval_status = 'rejected', updated_at = NOW()
         WHERE id = $1::uuid AND company_id = $2::uuid AND approval_status = 'pending'
         RETURNING id, approval_status`,
        [request.reference_id, request.company_id],
      );
      if (!rejected[0]) throw new BadRequestException("Pengeluaran tidak lagi menunggu persetujuan.");
      return rejected[0];
    }

    const openPeriod = await manager.query(
      `SELECT id FROM settings.accounting_periods
       WHERE company_id = $1::uuid AND status = 'open' LIMIT 1 FOR UPDATE`,
      [request.company_id],
    );
    if (!openPeriod.length) throw new BadRequestException("Periode akuntansi sudah ditutup; pengeluaran tidak dapat diposting.");

    const budgetRows = await manager.query(
      `SELECT bi.id, bi.budget_amount, b.status AS budget_status
       FROM finance.budget_items bi
       INNER JOIN finance.budgets b ON b.id = bi.budget_id AND b.company_id = $2::uuid
       WHERE bi.id = $1::uuid LIMIT 1 FOR UPDATE OF bi, b`,
      [expense.budget_item_id, request.company_id],
    );
    const budgetItem = budgetRows[0];
    if (!budgetItem || budgetItem.budget_status !== "active") {
      throw new BadRequestException("Item anggaran tidak lagi aktif.");
    }

    const commitments = await manager.query(
      `SELECT
         COALESCE((SELECT SUM(br.amount) FROM finance.budget_realizations br WHERE br.budget_item_id = $1::uuid), 0)
         + COALESCE((SELECT SUM(er.amount) FROM finance.expense_records er
                     WHERE er.budget_item_id = $1::uuid AND er.approval_status = 'pending'
                       AND er.id <> $2::uuid), 0)
         + COALESCE((SELECT SUM(fr.amount + COALESCE(fr.tax_amount, 0)) FROM finance.fund_requests fr
                     WHERE fr.company_id = $3::uuid AND fr.budget_item_id = $1::uuid
                       AND fr.status IN ('pending', 'approved')), 0) AS committed`,
      [expense.budget_item_id, request.reference_id, request.company_id],
    );
    if (Number(commitments[0]?.committed ?? 0) + Number(expense.amount) > Number(budgetItem.budget_amount)) {
      throw new BadRequestException("Sisa anggaran tidak lagi mencukupi untuk menyetujui pengeluaran ini.");
    }

    await postExpenseRecord(manager, {
      company_id: request.company_id,
      user_id: expense.user_id,
      expense_id: expense.id,
      budget_item_id: expense.budget_item_id,
      expense_category_id: expense.expense_category_id,
      expense_type_id: expense.expense_type_id,
      cash_account_id: expense.cash_account_id,
      amount: expense.amount,
      description: expense.description,
      date: expense.date,
    });
    return { id: String(expense.id), approval_status: "approved", approved_by: action.actor_user_id ?? null };
  }
}
