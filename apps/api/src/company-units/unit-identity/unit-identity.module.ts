//=================================================================
// apps\api\src\company-units\unit-identity\unit-identity.module.ts
//=================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { UnitIdentityService } from "./unit-identity.service";
import { UnitIdentityController } from "./unit-identity.controller";

import { CompanyUnitEntity } from "../entities/company-units.entity";
import { UnitSettingsEntity } from "../unit-settings/entities/unit-settings.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CompanyUnitEntity,   // ✅ WAJIB ada di sini
      UnitSettingsEntity,  // ✅ dan ini juga
    ]),
  ],
  controllers: [UnitIdentityController],
  providers: [UnitIdentityService],
})
export class UnitIdentityModule {}
