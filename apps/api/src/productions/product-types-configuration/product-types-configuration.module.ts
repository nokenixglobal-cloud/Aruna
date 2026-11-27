//=======================================================================================
// apps/api/src/productions/product-types-configuration/product-types-configuration.module.ts
//=======================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ProductTypesConfigurationController } from "./product-types-configuration.controller";
import { ProductTypesConfigurationService } from "./product-types-configuration.service";
import { ProductTypeConfigurationEntity } from "./entities/product-type-configuration.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductTypeConfigurationEntity,
    ]),
  ],

  controllers: [
    ProductTypesConfigurationController,
  ],

  providers: [
    ProductTypesConfigurationService,
  ],

  exports: [
    ProductTypesConfigurationService,
    TypeOrmModule,
  ],
})
export class ProductTypesConfigurationModule {}
