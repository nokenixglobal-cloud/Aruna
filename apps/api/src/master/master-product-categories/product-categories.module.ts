//=================================================================================
// apps/api/src/master/master-product-categories/product-categories.module.ts
//=================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ProductCategoriesController } from "./product-categories.controller";
import { ProductCategoriesService } from "./product-categories.service";
import { ProductCategoryEntity } from "./entities/product-category.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductCategoryEntity,
    ]),
  ],

  controllers: [
    ProductCategoriesController,
  ],

  providers: [
    ProductCategoriesService,
  ],

  exports: [
    ProductCategoriesService,
    TypeOrmModule,
  ],
})
export class ProductCategoriesModule {}

