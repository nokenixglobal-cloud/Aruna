// ====================================================================
// D:\aruna\apps\api\src\sales\sales.transactions\sales.transactions.module.ts
// ====================================================================

import { Module } from '@nestjs/common';
import { SalesTransactionsController } from './sales.transactions.controller';
import { SalesTransactionsService } from './sales.transactions.service';

@Module({
  controllers: [SalesTransactionsController],
  providers: [SalesTransactionsService],
  exports: [SalesTransactionsService],
})
export class SalesTransactionsModule {}