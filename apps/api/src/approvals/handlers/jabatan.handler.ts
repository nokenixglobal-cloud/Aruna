// ======================================================================
// src/approvals/handlers/jabatan.handler.ts
// ======================================================================

import { Pool } from "pg";

export class JabatanApprovalHandler {
  constructor(private readonly db: Pool) {}

  // =========================
  // AFTER APPROVE
  // =========================
  async onApprove(entityId: string, companyId: string) {
    await this.db.query(
      `
      UPDATE companies.company_jabatan
      SET status = 'approved',
          is_active = true,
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
      UPDATE companies.company_jabatan
      SET status = 'rejected',
          updated_at = now()
      WHERE id = $1
        AND company_id = $2
      `,
      [entityId, companyId],
    );
  }
}