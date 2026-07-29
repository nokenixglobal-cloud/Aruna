//=============================================================================
// D:\aruna\apps\api\src\company\accounting\equity-transaction\equity-transactions.module.ts
//=============================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { EquityTransaction } from "./entities/equity-transaction.entity";
import { EquityTransactionsController } from "./equity-transactions.controller";
import { EquityTransactionsService } from "./equity-transactions.service";

@Module({
  imports: [TypeOrmModule.forFeature([EquityTransaction])],
  controllers: [EquityTransactionsController],
  providers: [EquityTransactionsService],
  exports: [EquityTransactionsService],
})
export class EquityTransactionsModule {}
