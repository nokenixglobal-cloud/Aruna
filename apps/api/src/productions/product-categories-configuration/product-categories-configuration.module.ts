//=======================================================================================
// apps/api/src/productions/product-categories-configuration/product-categories-configuration.module.ts
//=======================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ProductCategoriesConfigurationController } from "./product-categories-configuration.controller";
import { ProductCategoriesConfigurationService } from "./product-categories-configuration.service";
import { ProductCategoryConfigurationEntity } from "./entities/product-category-configuration.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductCategoryConfigurationEntity,
    ]),
  ],

  controllers: [
    ProductCategoriesConfigurationController,
  ],

  providers: [
    ProductCategoriesConfigurationService,
  ],

  exports: [
    ProductCategoriesConfigurationService,
    TypeOrmModule,
  ],
})
export class ProductCategoriesConfigurationModule {}