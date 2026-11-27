//==============================================================================
// apps\api\src\modules\inventory\stock-balances\stock-balances.module.ts
//==============================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { StockBalanceEntity } from "./entities/stock-balance.entity";
import { ProductEntity } from "../../../productions/products/entities/product.entity";
import { ProductVariantEntity } from "../../../productions/products/entities/product-variant.entity";
import { WarehouseEntity } from "../warehouses/entities/warehouses.entity";
import { StockMovement } from "../stock-movements/entities/stock-movement.entity";
import { StockBalancesService } from "./stock-balances.service";
import { StockBalancesController } from "./stock-balances.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      StockBalanceEntity,
      ProductEntity,
      ProductVariantEntity,
      WarehouseEntity,
      StockMovement,
    ]),
  ],

  controllers: [
    StockBalancesController,
  ],

  providers: [
    StockBalancesService,
  ],

  exports: [
    StockBalancesService,
  ],
})
export class StockBalancesModule {}