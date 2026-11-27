//===================================================================
// apps/api/src/modules/inventory/stock-opname/stock-opname.module.ts
//===================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StockMovement } from '../stock-movements/entities/stock-movement.entity';
import { StockOpnameItem } from './entities/stock-opname-item.entity';
import { StockOpname } from './entities/stock-opname.entity';
import { StockOpnameController } from './stock-opname.controller';
import { StockOpnameService } from './stock-opname.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      StockOpname,
      StockOpnameItem,
      StockMovement,
    ]),
  ],
  controllers: [
    StockOpnameController,
  ],
  providers: [
    StockOpnameService,
  ],
  exports: [
    StockOpnameService,
  ],
})
export class StockOpnameModule {}
