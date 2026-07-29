//==================================================
// D:\aruna\apps\api\src\database\database.provider.ts
//==================================================

import { ConfigService } from "@nestjs/config";
import { Pool } from "pg";

// ==================================================
// GLOBAL PG POOL PROVIDER
// Bisa dipakai di semua module via @Inject('PG_POOL')
// ==================================================
export const DatabaseProvider = {
  provide: "PG_POOL",
  useFactory: async (config: ConfigService) => {

    /**
     * ⚠️ URUTAN SEARCH_PATH SANGAT PENTING
     *
     * 1. core        → users, auth, tenants (PALING KRITIS)
     * 2. companies   → company, units, manpower
     * 3. operations  → pricing, bidang usaha
     * 4. system      → invoices, subscriptions
     * 5. finance     → saldo, transaksi
     * 6. sales       → customer, transaksi
     * 7. settings    → preferences, policies
     * 8. public      → fallback (HARUS PALING AKHIR)
     *
     * Dengan ini:
     * - query lama tanpa schema TIDAK ERROR
     * - tidak pernah lagi nyasar ke public.users
     */
    const pool = new Pool({
      host: config.get<string>("POSTGRES_HOST") ?? "localhost",
      port: Number(config.get<string>("POSTGRES_PORT") ?? 5432),
      user: config.get<string>("POSTGRES_USER") ?? "postgres",
      password: config.get<string>("POSTGRES_PASSWORD") ?? "password",
      database: config.get<string>("POSTGRES_DB") ?? "aruna_db",

      // 🔑 KUNCI STABILITAS SISTEM
      options:
        "-c search_path=" +
        [
          "core",
          "companies",
          "operations",
          "system",
          "finance",
          "sales",
          "settings",
          "public",
        ].join(","),
    });

    // ==================================================
    // DEBUG LOG (boleh dihapus nanti)
    // ==================================================
    pool.on("connect", () => {
      console.log(
        "🚀 PG_POOL connected | search_path=core,companies,operations,system,finance,sales,settings,public"
      );
    });

    pool.on("error", (err) => {
      console.error("❌ PG_POOL error:", err.message);
    });

    return pool;
  },
  inject: [ConfigService],
};
