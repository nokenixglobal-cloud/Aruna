//================================================================
// D:\aruna\apps\api\src\settings\system\settings-system.module.ts
//================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

/* ================= CONTROLLERS ================= */
import { SystemController } from "./controllers/system.controller";
import { BrandingController } from "./controllers/branding.controller";
import { TemplatesController } from "./controllers/templates.controller";
import { PeriodeController } from "./controllers/periode.controller";
import { FormatSettingsController } from "./controllers/format-settings.controller";

/* ================= SERVICES ================= */
import { SystemService } from "./services/system.service";
import { BrandingService } from "./services/branding.service";
import { TemplatesService } from "./services/templates.service";
import { PeriodeService } from "./services/periode.service";
import { FormatSettingsService } from "./services/format-settings.service";

/* ================= ENTITIES ================= */
import { FormatSettings } from "./entities/format-settings.entity";
import { AccountingPeriod } from "./entities/accounting-period.entity";


@Module({
  imports: [
    // Semua entity system-level
    TypeOrmModule.forFeature([
      FormatSettings,
      AccountingPeriod,
    ]),
  ],

  controllers: [
    SystemController,
    BrandingController,
    TemplatesController,
    PeriodeController, // ✅ Periode Akuntansi
    FormatSettingsController,
  ],

  providers: [
    SystemService,
    BrandingService,
    TemplatesService,
    PeriodeService, // ✅ Periode Akuntansi
    FormatSettingsService,
  ],

  exports: [
    // Diexport supaya bisa dipakai modul lain (Budget, Transaksi, dll)
    PeriodeService,
  ],
})
export class SettingsSystemModule {}
