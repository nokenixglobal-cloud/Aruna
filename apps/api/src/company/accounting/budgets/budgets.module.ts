// =========================================================
// apps\api\src\company\accounting\budgets\budgets.module.ts
// =========================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

/* ===================== ENTITIES ===================== */
import { Budget } from "./entities/budget.entity";
import { BudgetItem } from "./entities/budget-item.entity";
import { BudgetRealization } from "./entities/budget-realization.entity";
import { BudgetRevision } from "./entities/budget-revision.entity";
import { AccountingPeriod } from "../../../settings/system/entities/accounting-period.entity";

/* ===================== CONTROLLERS ===================== */
import { BudgetsController } from "./controllers/budgets.controller";
import { BudgetItemsController } from "./controllers/budget-items.controller";
import { BudgetAllocation } from "../budget-allocations/entities/budget-allocation.entity";

/* ===================== SERVICES ===================== */
import { BudgetsService } from "./services/budgets.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Budget,
      BudgetItem,
      BudgetAllocation,
      AccountingPeriod,
      BudgetRealization,
      BudgetRevision,
    ]),
  ],

  controllers: [
    BudgetsController,
    BudgetItemsController,
  ],

  providers: [
    BudgetsService,
  ],

  exports: [
    BudgetsService,
    TypeOrmModule,
  ],
})
export class BudgetsModule {}
