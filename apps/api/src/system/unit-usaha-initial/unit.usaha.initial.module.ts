//=============================================================================
// D:\aruna\apps\api\src\system\unit-usaha-initial\unit-usaha-initial.module.ts
//=============================================================================

import { Module } from "@nestjs/common";

import { UnitUsahaInitialController } from "./unit.usaha.initial.controller";
import { UnitUsahaInitialService } from "./unit.usaha.initial.service";

// Agar bisa update logo lewat UploadModule
import { AuthModule } from "../auth/auth.module";
import { CompanyCoreModule } from "../../company/company-core/company.core.module";

@Module({
  imports: [
    AuthModule,
    CompanyCoreModule,
  ],
  controllers: [UnitUsahaInitialController],
  providers: [UnitUsahaInitialService],
  exports: [UnitUsahaInitialService],  
})
export class UnitUsahaInitialModule {}
