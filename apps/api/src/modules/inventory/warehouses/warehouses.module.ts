//============================================================
// apps\api\src\modules\inventory\warehouses\warehouses.module.ts
//============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { WarehouseEntity } from "./entities/warehouses.entity";
import { WarehousesService } from "./warehouses.service";
import { WarehousesController } from "./warehouses.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WarehouseEntity,
    ]),
  ],

  controllers: [
    WarehousesController,
  ],

  providers: [
    WarehousesService,
  ],

  exports: [
    WarehousesService,
  ],
})
export class WarehousesModule {}