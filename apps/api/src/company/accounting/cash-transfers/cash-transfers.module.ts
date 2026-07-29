//=================================================================================
// D:\aruna\apps\api\src\company\accounting\cash-transfers\cash-transfers.module.ts
//=================================================================================

import { Module } from "@nestjs/common";
import { CashTransfersService } from "./cash-transfers.service";
import { CashTransfersController } from "./cash-transfers.controller";

@Module({
  controllers: [CashTransfersController],
  providers: [CashTransfersService],
})
export class CashTransfersModule {}
