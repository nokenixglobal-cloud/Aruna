// =============================================================
// apps\api\src\company\accounting\expense-records\expense-records.module.ts
// =============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

/* ===================== ENTITIES ===================== */
import { ExpenseRecord } from "./entities/expense-record.entity";
import { Budget } from "../budgets/entities/budget.entity";
import { BudgetItem } from "../budgets/entities/budget-item.entity";
import { BudgetRealization } from "../budgets/entities/budget-realization.entity";
import { AccountingPeriod } from "../../../settings/periode/entities/accounting-period.entity";
import { ExpenseCategory } from "../accounting-setting/entities/expense-category.entity";
import { FundRequest } from "../fund-requests/entities/fund-request.entity";

/* ===================== CONTROLLERS ===================== */
import { ExpenseRecordsController } from "./controllers/expense-records.controller";

/* ===================== SERVICES ===================== */
import { ExpenseRecordsService } from "./services/expense-records.service";
import { ApprovalEngineModule } from "../../../core/approval-engine/approval-engine.module";

@Module({
  imports: [
    ApprovalEngineModule,
    TypeOrmModule.forFeature([
      ExpenseRecord,
      AccountingPeriod,
      Budget,
      BudgetItem,
      BudgetRealization,
      ExpenseCategory,
      FundRequest,
    ]),
  ],

  controllers: [
    ExpenseRecordsController,
  ],

  providers: [
    ExpenseRecordsService,
  ],

  exports: [
    ExpenseRecordsService,
    TypeOrmModule,
  ],
})
export class ExpenseRecordsModule {}
