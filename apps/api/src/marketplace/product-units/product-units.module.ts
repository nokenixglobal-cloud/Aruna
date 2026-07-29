//========================================================================
// D:\aruna\apps\api\src\marketplace\product-units\product-units.module.ts
//========================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ProductUnitsController } from "./product-units.controller";
import { ProductUnitsService } from "./product-units.service";

import { ProductUnitEntity } from "./entities/product-unit.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductUnitEntity,
    ]),
  ],
  controllers: [
    ProductUnitsController,
  ],
  providers: [ProductUnitsService],
  exports: [ProductUnitsService],
})
export class ProductUnitsModule {}
