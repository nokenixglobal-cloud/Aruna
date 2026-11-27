//==========================================================
// apps/api/src/upload/system-company-logo/system-company-logo.module.ts
//==========================================================

import { Module } from "@nestjs/common";

import { SystemCompanyModule } from "../../system/system-company/system-company.module";

import { SystemCompanyLogoController } from "./system-company-logo.controller";
import { SystemCompanyLogoService } from "./system-company-logo.service";

@Module({
  imports: [
    SystemCompanyModule,
  ],

  controllers: [
    SystemCompanyLogoController,
  ],

  providers: [
    SystemCompanyLogoService,
  ],

  exports: [
    SystemCompanyLogoService,
  ],
})
export class SystemCompanyLogoModule {}