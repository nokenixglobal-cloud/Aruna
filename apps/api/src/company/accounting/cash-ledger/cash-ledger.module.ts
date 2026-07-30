//======================================================
// apps\api\src\company\accounting\cash-ledger\cash-ledger.module.ts
//======================================================

import { Module } from "@nestjs/common";
import { CashLedgerService } from "./cash-ledger.service";
import { CashLedgerController } from "./cash-ledger.controller";

@Module({
  controllers: [CashLedgerController],
  providers: [CashLedgerService],
})
export class CashLedgerModule {}
