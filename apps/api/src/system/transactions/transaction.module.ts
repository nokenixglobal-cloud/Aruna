//=================================================================
// D:\aruna\apps\api\src\system\transactions\transaction.module.ts
//=================================================================

import { Module } from "@nestjs/common";
import { TransactionService } from "./transaction.service";
import { TransactionController } from "./transaction.controller";
import { TransactionSystemStatsController } from "./transaction.stats.controller";


@Module({
  providers: [TransactionService],
  controllers: [TransactionController, TransactionSystemStatsController],
  exports: [TransactionService], // ⬅ supaya bisa dipakai user-service & user-management
})
export class TransactionModule {}
