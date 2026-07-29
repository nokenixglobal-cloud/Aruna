//============================================================
// D:\aruna\apps\api\src\modules\inventory\inventory.module.ts
//============================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pool } from "pg";

import { PopulationSourceModule } from './population-source/population-source.module';
import { OutflowReasonsModule } from './product-outflow-reasons/outflow-reasons.module';
import { OutflowMethodsModule } from './product-outflow-methods/outflow-methods.module';
import { StockMovement } from './entities/stock-movement.entity';

import { StockHistoryController } from './controllers/stock-history.controller';
import { StockInController } from './controllers/stock-in.controller';
import { StockOutController } from './controllers/stock-out.controller';
import { StockAdjustmentController } from './controllers/stock-adjustment.controller';
import { StockOpnameController } from './controllers/stock-opname.controller';
import { StockImportController } from './controllers/stock-import.controller';
import { OrdersController } from "./controllers/orders.controller";

import { StockHistoryService } from './services/stock-history.service';
import { StockInService } from './services/stock-in.service';
import { StockOutService } from './services/stock-out.service';
import { StockAdjustmentService } from './services/stock-adjustment.service';
import { StockOpnameService } from './services/stock-opname.service';
import { StockImportService } from './services/stock-import.service';
import { OrdersService } from "./services/orders.service";

/* ================= WAREHOUSE ================= */
import { WarehouseEntity } from './warehouses/entities/warehouses.entity';
import { WarehousesService } from './warehouses/warehouses.service';
import { WarehousesController } from './warehouses/warehouses.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      StockMovement,
      WarehouseEntity,  
    ]),
      PopulationSourceModule,
      OutflowReasonsModule,
      OutflowMethodsModule,
  ],
  controllers: [
    StockHistoryController,
    StockInController,
    StockOutController,
    StockAdjustmentController,
    StockOpnameController,
    StockImportController,
    WarehousesController,  
    OrdersController,
  ],
  providers: [
    StockHistoryService,
    StockInService,
    StockOutService,
    StockAdjustmentService,
    StockOpnameService,
    StockImportService,
    WarehousesService,  
    OrdersService,
    {
      provide: Pool,
      useFactory: () => {
        return new Pool({
          connectionString: process.env.DATABASE_URL,
        });
      },
    },    
  ],
  exports: [
    WarehousesService,  
  ],
})
export class InventoryModule {}
