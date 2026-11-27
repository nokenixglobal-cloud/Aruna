//====================================================================================
// apps\api\src\company\accounting\fund-requests\fund-requests.module.ts
//====================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { FundRequest } from "./entities/fund-request.entity";
import { FundRequestsController } from "./fund-requests.controller";
import { FundRequestsService } from "./fund-requests.service";

import { Budget } from "../budgets/entities/budget.entity";
import { BudgetItem } from "../budgets/entities/budget-item.entity";
import { BudgetRealization } from "../budgets/entities/budget-realization.entity";

import { TaxType } from "../tax-types/entities/tax-type.entity";
import { ApprovalEngineModule } from "../../../core/approval-engine/approval-engine.module";

@Module({
  imports: [
    ApprovalEngineModule,
    TypeOrmModule.forFeature([
      FundRequest,
      Budget,
      BudgetItem,
      BudgetRealization,
      TaxType,
    ]),
  ],

  controllers: [
    FundRequestsController,
  ],

  providers: [
    FundRequestsService,
  ],

  exports: [
    FundRequestsService,
  ],
})
export class FundRequestsModule {}
