//======================================================================
// D:\aruna\apps\api\src\company\accounting\cash-accounts\cash-accounts.module.ts
//======================================================================

import { Module } from "@nestjs/common";
import { CashAccountsController } from "./cash-accounts.controller";
import { CashAccountsService } from "./cash-accounts.service";

@Module({
  controllers: [CashAccountsController],
  providers: [CashAccountsService],
  exports: [CashAccountsService],
})
export class CashAccountsModule {}
