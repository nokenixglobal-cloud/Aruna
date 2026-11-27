//=========================================================================
// apps/api/src/modules/inventory/stock-movements/stock-movements.module.ts
//=========================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StockMovement } from './entities/stock-movement.entity';
import { StockHistoryController } from './stock-history.controller';
import { StockMovementsController } from './stock-movements.controller';
import { StockMovementsService } from './stock-movements.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      StockMovement,
    ]),
  ],
  controllers: [
    StockMovementsController,
    StockHistoryController,
  ],
  providers: [
    StockMovementsService,
  ],
  exports: [
    StockMovementsService,
  ],
})
export class StockMovementsModule {}
