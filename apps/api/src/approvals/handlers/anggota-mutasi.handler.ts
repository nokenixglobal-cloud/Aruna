// ======================================================================
// src/approvals/handlers/anggota-mutasi.handler.ts
// ======================================================================

import { Pool } from "pg";

export class AnggotaMutasiApprovalHandler {
  constructor(private readonly db: Pool) {}

  // =========================
  // AFTER APPROVE
  // =========================
  async onApprove(entityId: string) {
    await this.db.query(
      `
      UPDATE koperasi.anggota_mutasi
      SET status_approval = 'approved'
      WHERE id = $1
      `,
      [entityId],
    );
  }

  // =========================
  // AFTER REJECT
  // =========================
  async onReject(entityId: string) {
    await this.db.query(
      `
      UPDATE koperasi.anggota_mutasi
      SET status_approval = 'rejected'
      WHERE id = $1
      `,
      [entityId],
    );
  }
}