//============================================================
// apps\api\src\modules\inventory\inventory.module.ts
//============================================================

import { Module } from "@nestjs/common";

import { PopulationSourceModule } from "./population-source/population-source.module";
import { OutflowReasonsModule } from "./product-outflow-reasons/outflow-reasons.module";
import { OutflowMethodsModule } from "./product-outflow-methods/outflow-methods.module";
import { WarehousesModule } from "./warehouses/warehouses.module";
import { ShowcasesModule } from "./showcases/showcases.module";
import { StockBalancesModule } from "./stock-balances/stock-balances.module";
import { StockMovementsModule } from "./stock-movements/stock-movements.module";
import { StockOpnameModule } from "./stock-opname/stock-opname.module";
import { StockImportLogsModule } from "./stock-import-logs/stock-import-logs.module";
import { StockAlertsModule } from "./stock-alerts/stock-alerts.module";
import { StockInModule } from "./stock-in/stock-in.module";
import { StockOutModule } from "./stock-out/stock-out.module";
import { StockHistoryModule } from "./stock-history/stock-history.module";
import { OrderModule } from "./order/order.module";

@Module({
  imports: [
    PopulationSourceModule,
    OutflowReasonsModule,
    OutflowMethodsModule,
    WarehousesModule,
    ShowcasesModule,
    StockBalancesModule,
    StockMovementsModule,
    StockOpnameModule,
    StockImportLogsModule,
    StockAlertsModule,
    StockInModule,
    StockOutModule,
    StockHistoryModule,
    OrderModule,
  ],
})
export class InventoryModule {}