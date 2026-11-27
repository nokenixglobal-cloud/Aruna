//======================================================================
// apps/api/src/company/accounting/cash-accounts/cash-accounts.module.ts
//======================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CashAccountsController } from "./cash-accounts.controller";
import { CashAccountsPublicController } from "./cash-accounts.public.controller";
import { CashAccountsService } from "./cash-accounts.service";
import { CashAccountEntity } from "./entities/cash-account.entity";
import { CashAccountPaymentChannelEntity } from "./entities/cash-account-payment-channel.entity";

@Module({

  imports: [
    TypeOrmModule.forFeature([
      CashAccountEntity,
      CashAccountPaymentChannelEntity,
    ]),
  ],

  controllers: [
    CashAccountsController,
    CashAccountsPublicController,
  ],
  providers: [
    CashAccountsService,
  ],

  exports: [
    CashAccountsService,
  ],
})

export class CashAccountsModule {}