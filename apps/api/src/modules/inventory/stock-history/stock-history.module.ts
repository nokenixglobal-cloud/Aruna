//======================================================================
// apps/api/src/modules/inventory/stock-history/stock-history.module.ts
//======================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StockMovement } from '../stock-movements/entities/stock-movement.entity';
import { StockHistoryController } from './stock-history.controller';
import { StockHistoryService } from './stock-history.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      StockMovement,
    ]),
  ],
  controllers: [
    StockHistoryController,
  ],
  providers: [
    StockHistoryService,
  ],
  exports: [
    StockHistoryService,
  ],
})
export class StockHistoryModule {}
