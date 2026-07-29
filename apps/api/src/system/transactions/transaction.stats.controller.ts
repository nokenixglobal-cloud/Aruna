//==========================================================================
// D:\aruna\apps\api\src\system\transactions\transaction.stats.controller.ts
//==========================================================================

import { Controller, Get } from "@nestjs/common";
import { Pool } from "pg";

@Controller("system/dashboard")
export class TransactionSystemStatsController {
  private readonly pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  @Get("stats")
  async getSystemStats() {
    const client = await this.pool.connect();
    try {
      //
      // ==============================================================
      // 🔥 AMBIL SEMUA FIELD DARI VIEW — SESUAI FORMAT UNTUK FE
      // ==============================================================
      //
      const view = await client.query(`
        SELECT
          total_user              AS total_users,
          active_users,
          nonactive_users,
          total_companies,
          total_unit              AS total_unit_usaha,
          total_transactions,
          total_transactions_amount,
          total_balance_user,
          total_deposit_user,
          company_forms_usage,
          business_fields_usage_by_unit
        FROM system.dashboard_stats_v4;
      `);

      if (!view.rows.length) {
        return { stats: {} };
      }

      const row = view.rows[0];

      // ==============================================================
      // 🧭 NORMALISASI KE FORMAT YANG DIPAKAI `page.tsx`
      // ==============================================================
      //
      return {
        total_users: row.total_users,
        active_users: row.active_users,
        pending_setup: 0,                 // belum ada sumber, aman default
        waiting_approval: 0,              // bisa diisi nanti (core.users / approvals)
        total_unit_usaha: row.total_unit_usaha,

        // 💰 pembayaran & transaksi
        total_payments: Number(row.total_transactions_amount) ?? 0,
        total_transactions: Number(row.total_transactions) ?? 0,
        total_deposit: Number(row.total_deposit_user) ?? 0,

        // 💼 saldo sistem & user
        user_balance: Number(row.total_balance_user) ?? 0,

        // 📊 distribusi bentuk badan usaha
        // FE akan merge dengan BENTUK_COMPANY_MASTER
        company_forms_usage: row.company_forms_usage ?? [],

        // 📊 distribusi bidang usaha (berdasarkan unit)
        business_fields_usage:
          (row.business_fields_usage_by_company ?? []).map((x: any) => ({
            kode: x.kode,
            nama: x.nama,
            total: x.total_companies ?? 0,   // <-- NORMALISASI JADI "total"
          })),


        // 🚧 grafik bulanan — aman default kosong
        monthly_users: [],
        monthly_payments: [],
      };
    } finally {
      client.release();
    }
  }
}
