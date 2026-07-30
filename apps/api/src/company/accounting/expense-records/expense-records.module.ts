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
import { AccountingPeriod } from "../../../settings/system/entities/accounting-period.entity";
import { ExpenseCategory } from "../accounting-setting/entities/expense-category.entity";

/* ===================== CONTROLLERS ===================== */
import { ExpenseRecordsController } from "./controllers/expense-records.controller";

/* ===================== SERVICES ===================== */
import { ExpenseRecordsService } from "./services/expense-records.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ExpenseRecord,
      AccountingPeriod,
      Budget,
      BudgetItem,
      BudgetRealization,
      ExpenseCategory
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