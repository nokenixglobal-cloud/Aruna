// ======================================================================
// src/approvals/handlers/employee-request.handler.ts
// ======================================================================

import { Pool } from "pg";

export class EmployeeRequestApprovalHandler {
  constructor(private readonly db: Pool) {}

  // =========================
  // AFTER APPROVE
  // =========================
  async onApprove(entityId: string, companyId: string) {
    await this.db.query(
      `
      UPDATE companies.company_employee_requests
      SET updated_at = now()
      WHERE id = $1
        AND company_id = $2
      `,
      [entityId, companyId],
    );
  }

  // =========================
  // AFTER REJECT
  // =========================
  async onReject(entityId: string, companyId: string) {
    await this.db.query(
      `
      UPDATE companies.company_employee_requests
      SET updated_at = now()
      WHERE id = $1
        AND company_id = $2
      `,
      [entityId, companyId],
    );
  }
}