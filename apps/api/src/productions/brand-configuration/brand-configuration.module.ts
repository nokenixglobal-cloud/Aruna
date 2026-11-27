//==========================================================================================
// apps/api/src/productions/brand-configuration/brand-configuration.module.ts
//==========================================================================================

import {
  Module,
} from "@nestjs/common";

import {
  TypeOrmModule,
} from "@nestjs/typeorm";

import {
  BrandConfigurationEntity,
} from "./entities/brand-configuration.entity";

import {
  BrandConfigurationController,
} from "./brand-configuration.controller";

import {
  BrandConfigurationService,
} from "./brand-configuration.service";

import {
  CompanyUnitEntity,
} from "../../company-units/entities/company-units.entity";

import {
  BrandEntity,
} from "../../master/master-brands/entities/brand.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      // =================================================
      // BRAND CONFIGURATION
      // =================================================

      BrandConfigurationEntity,

      // =================================================
      // COMPANY UNIT
      //
      // Digunakan untuk validasi:
      // companies.company_units.unit_uuid
      // =================================================

      CompanyUnitEntity,

      // =================================================
      // MASTER BRAND
      //
      // Digunakan oleh:
      //
      // applyMasterDefaults()
      //
      // untuk mengambil:
      //
      // master.brands
      // =================================================

      BrandEntity,
    ]),
  ],

  controllers: [
    BrandConfigurationController,
  ],

  providers: [
    BrandConfigurationService,
  ],

  exports: [
    BrandConfigurationService,
  ],
})
export class BrandConfigurationModule {}