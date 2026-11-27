//==========================================================================================
// apps/api/src/productions/product-unit-configuration/product-unit-configuration.module.ts
//==========================================================================================

import {
  Module,
} from "@nestjs/common";

import {
  TypeOrmModule,
} from "@nestjs/typeorm";

import {
  ProductUnitConfigurationEntity,
} from "./entities/product-unit-configuration.entity";

import {
  ProductUnitConfigurationController,
} from "./product-unit-configuration.controller";

import {
  ProductUnitConfigurationService,
} from "./product-unit-configuration.service";

import {
  CompanyUnitEntity,
} from "../../company-units/entities/company-units.entity";

import {
  ProductUnitEntity,
} from "../../master/master-product-units/entities/product-unit.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      // =================================================
      // PRODUCT UNIT CONFIGURATION
      // =================================================

      ProductUnitConfigurationEntity,

      // =================================================
      // COMPANY UNIT
      // =================================================

      CompanyUnitEntity,

      // =================================================
      // MASTER PRODUCT UNIT
      // =================================================

      ProductUnitEntity,
    ]),
  ],

  controllers: [
    ProductUnitConfigurationController,
  ],

  providers: [
    ProductUnitConfigurationService,
  ],

  exports: [
    ProductUnitConfigurationService,
  ],
})
export class ProductUnitConfigurationModule {}