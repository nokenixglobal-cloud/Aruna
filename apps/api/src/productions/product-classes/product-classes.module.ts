//===================================================================
// apps\api\src\productions\product-classes\product-classes.module.ts
//===================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ProductClassesController } from "./product-classes.controller";
import { ProductClassesService } from "./product-classes.service";
import { ProductClass } from "./entities/product-class.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductClass,
    ]),
  ],

  controllers: [
    ProductClassesController,
  ],

  providers: [
    ProductClassesService,
  ],

  exports: [
    ProductClassesService,
    TypeOrmModule,
  ],
})
export class ProductClassesModule {}