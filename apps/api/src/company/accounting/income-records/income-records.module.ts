//========================================================================
// apps\api\src\company\accounting\income-records\income-records.module.ts
//========================================================================

import { Module } from "@nestjs/common";
import { IncomeRecordsController } from "./income-records.controller";
import { IncomeRecordsService } from "./income-records.service";

@Module({
  controllers: [IncomeRecordsController],
  providers: [IncomeRecordsService],
})
export class IncomeRecordsModule {}
