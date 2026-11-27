//=============================================================
// apps\api\src\company\purchase-order\purchase-order.module.ts
//=============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { PurchaseOrderEntity } from "./entities/purchase-order.entity";
import { PurchaseOrderItemEntity } from "./entities/purchase-order-item.entity";
import { PurchaseOrderController } from "./purchase-order.controller";
import { PurchaseOrderService } from "./purchase-order.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PurchaseOrderEntity,
      PurchaseOrderItemEntity,
    ]),
  ],
  controllers: [
    PurchaseOrderController,
  ],
  providers: [
    PurchaseOrderService,
  ],
  exports: [
    PurchaseOrderService,
  ],
})
export class PurchaseOrderModule {}