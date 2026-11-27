//=======================================================================
// apps/api/src/master/master-product-types/product-types.module.ts
//=======================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ProductTypesController } from "./product-types.controller";
import { ProductTypesService } from "./product-types.service";
import { ProductTypeEntity } from "./entities/product-type.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductTypeEntity,
    ]),
  ],

  controllers: [
    ProductTypesController,
  ],

  providers: [
    ProductTypesService,
  ],

  exports: [
    ProductTypesService,
    TypeOrmModule,
  ],
})
export class ProductTypesModule {}

