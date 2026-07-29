// ======================================================================
// src/approvals/handlers/manpower.handler.ts
// ======================================================================

import { Pool } from "pg";

export class ManpowerApprovalHandler {
  constructor(private readonly db: Pool) {}

  // =========================
  // AFTER APPROVE
  // =========================
  async onApprove(entityId: string, companyId: string) {
    await this.db.query(
      `
      UPDATE companies.company_manpower
      SET status = 'approved',
          updated_at = now()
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
      UPDATE companies.company_manpower
      SET status = 'rejected',
          updated_at = now()
      WHERE id = $1
        AND company_id = $2
      `,
      [entityId, companyId],
    );
  }
}