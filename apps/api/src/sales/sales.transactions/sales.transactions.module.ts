// ====================================================================
// apps\api\src\sales\sales.transactions\sales.transactions.module.ts
// ====================================================================

import { Module } from '@nestjs/common';

import { SalesTransactionsController } from './sales.transactions.controller';
import { SalesTransactionsService } from './sales.transactions.service';

import { CashService } from './services/cash.service';
import { InventoryStockService } from './services/inventory-stock.service';
import { AssembledStockService } from './services/assembled-stock.service';

@Module({
  controllers: [
    SalesTransactionsController,
  ],

  providers: [
    SalesTransactionsService,
    CashService,
    InventoryStockService,
    AssembledStockService,
  ],

  exports: [
    SalesTransactionsService,
  ],
})
export class SalesTransactionsModule {}