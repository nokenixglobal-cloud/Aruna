//===================================================================
// apps\api\src\modules\inventory\stock-alerts\stock-alerts.module.ts
//===================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { StockAlert } from "./entities/stock-alert.entity";

import { StockAlertsController } from "./stock-alerts.controller";
import { StockAlertsService } from "./stock-alerts.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      StockAlert,
    ]),
  ],

  controllers: [
    StockAlertsController,
  ],

  providers: [
    StockAlertsService,
  ],

  exports: [
    StockAlertsService,
  ],
})
export class StockAlertsModule {}

