//============================================================
// D:\aruna\apps\api\src\company-units\company-units.module.ts
//============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CompanyUnitEntity } from "./entities/company-units.entity";
import { PosPricingSettingsEntity } from './unit-settings/entities/pos-pricing-settings.entity';
import { UnitSettingsEntity } from "./unit-settings/entities/unit-settings.entity";
import { Account } from "../company/accounting/accounting-setting/entities/accounts.entity";
import { PaymentMethod } from "../company/accounting/accounting-setting/entities/payment-method.entity";

import { CompanyUnitsController } from "./company-units.controller";
import { CompanyUnitsService } from "./company-units.service";

import { UnitSettingsController } from "./unit-settings/unit-settings.controller";
import { UnitSettingsService } from "./unit-settings/unit-settings.service";

import { UnitIdentityModule } from "./unit-identity/unit-identity.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CompanyUnitEntity,
      UnitSettingsEntity,
      PosPricingSettingsEntity,
      Account,
      PaymentMethod,
    ]),
    UnitIdentityModule,
  ],

  controllers: [
    CompanyUnitsController,
    UnitSettingsController,
  ],

  providers: [
    CompanyUnitsService,
    UnitSettingsService,
  ],

  exports: [
    CompanyUnitsService,
  ],
})
export class CompanyUnitsModule {}