// ============================================================
// apps/api/src/system/company/system-company.module.ts
// ============================================================

import { Module } from "@nestjs/common";

import { SystemCompanyController } from "./system-company.controller";
import { SystemCompanyService } from "./system-company.service";

@Module({
  controllers: [
    SystemCompanyController,
  ],

  providers: [
    SystemCompanyService,
  ],

  exports: [
    SystemCompanyService,
  ],
})
export class SystemCompanyModule {}