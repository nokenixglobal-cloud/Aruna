//======================================================================
// apps/api/src/modules/inventory/order/order.module.ts
//======================================================================

import {
  Module,
} from "@nestjs/common";

import {
  TypeOrmModule,
} from "@nestjs/typeorm";

import {
  Order,
} from "./entities/order.entity";

import {
  OrderItem,
} from "./entities/order-item.entity";

import {
  OrderItemAssembledSpec,
} from "./entities/order-item-assembled-spec.entity";

import {
  OrdersController,
} from "./orders.controller";

import {
  OrdersService,
} from "./orders.service";
import { NotificationsModule } from "../../../notifications/notifications.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      OrderItem,
      OrderItemAssembledSpec,
    ]),
    NotificationsModule,
  ],

  controllers: [
    OrdersController,
  ],

  providers: [
    OrdersService,
  ],

  exports: [
    OrdersService,
  ],
})
export class OrderModule {}
