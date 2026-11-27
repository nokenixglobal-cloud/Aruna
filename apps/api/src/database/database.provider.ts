//===========================================
// apps\api\src\database\database.provider.ts
//===========================================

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
     * Urutan search_path:
     * core → companies → operations → system
     * → finance → sales → settings → public
     */
    const pool = new Pool({
      host: config.get<string>("DB_HOST") ?? "localhost",
      port: Number(config.get<string>("DB_PORT") ?? 5432),
      user: config.get<string>("DB_USER") ?? "postgres",
      password: config.get<string>("DB_PASS") ?? "123456",
      database: config.get<string>("DB_NAME") ?? "aruna_db",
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

    pool.on("error", (err) => {
      console.error("PG_POOL error:", err.message);
    });

    return pool;
  },
  inject: [ConfigService],
};