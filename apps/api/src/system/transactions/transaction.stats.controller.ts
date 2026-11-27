//==========================================================================
// apps\api\src\system\transactions\transaction.stats.controller.ts
//==========================================================================

import {
  Controller,
  Get,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

@Controller("system/dashboard")
export class TransactionSystemStatsController {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  @Get("stats")
  async getSystemStats() {
    const client =
      await this.pool.connect();

    try {
      // ==============================================================
      // AMBIL DATA DARI VIEW
      // ==============================================================

      const view =
        await client.query(`
          SELECT
            total_user AS total_users,
            active_users,
            nonactive_users,
            total_companies,
            total_unit AS total_unit_usaha,
            total_transactions,
            total_transactions_amount,
            total_balance_user,
            total_deposit_user,
            company_forms_usage,
            business_fields_usage_by_unit
          FROM system.dashboard_stats_v4;
        `);

      if (!view.rows.length) {
        return {
          stats: {},
        };
      }

      const row =
        view.rows[0];

      // ==============================================================
      // NORMALISASI FORMAT UNTUK FRONTEND
      // ==============================================================

      return {
        total_users:
          row.total_users,

        active_users:
          row.active_users,

        pending_setup: 0,

        waiting_approval: 0,

        total_unit_usaha:
          row.total_unit_usaha,

        // ============================================================
        // PEMBAYARAN & TRANSAKSI
        // ============================================================

        total_payments:
          Number(
            row.total_transactions_amount ?? 0,
          ),

        total_transactions:
          Number(
            row.total_transactions ?? 0,
          ),

        total_deposit:
          Number(
            row.total_deposit_user ?? 0,
          ),

        // ============================================================
        // SALDO USER
        // ============================================================

        user_balance:
          Number(
            row.total_balance_user ?? 0,
          ),

        // ============================================================
        // BENTUK COMPANY
        // ============================================================

        company_forms_usage:
          row.company_forms_usage ?? [],

        // ============================================================
        // BIDANG USAHA
        // ==============================================================

        business_fields_usage:
          (
            row.business_fields_usage_by_unit ??
            []
          ).map((x: any) => ({
            kode: x.kode,
            nama: x.nama,
            total:
              x.total_companies ??
              x.total_units ??
              x.total ??
              0,
          })),

        // ============================================================
        // GRAFIK BULANAN
        // ==============================================================

        monthly_users: [],

        monthly_payments: [],
      };
    } finally {
      client.release();
    }
  }
}