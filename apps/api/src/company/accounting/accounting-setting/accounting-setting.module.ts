// ===============================================================================
// apps\api\src\company\accounting\accounting-setting\accounting-setting.module.ts
// ===============================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../../../system/auth/auth.module";

/* ===================== ENTITIES ===================== */
import { IncomeType } from "./entities/income-type.entity";
import { IncomeCategory } from "./entities/income-category.entity";
import { ExpenseType } from "./entities/expense-type.entity";
import { ExpenseCategory } from "./entities/expense-category.entity";
import { PaymentMethod } from "./entities/payment-method.entity";
import { LimitApproval } from "./entities/limit-approval.entity";

/* ===================== CONTROLLERS ===================== */
import { PaymentMethodsController } from "./controllers/payment-methods.controller";
import { PaymentMethodsPublicController } from "./controllers/payment-methods.public.controller";
import { IncomeTypesController } from "./controllers/income-types.controller";
import { IncomeCategoriesController } from "./controllers/income-categories.controller";
import { ExpenseTypesController } from "./controllers/expense-types.controller";
import { ExpenseCategoriesController } from "./controllers/expense-categories.controller";
import { LimitApprovalController } from "./controllers/limit-approval.controller";

/* ===================== SERVICES ===================== */
import { PaymentMethodsService } from "./services/payment-methods.service";
import { IncomeTypesService } from "./services/income-types.service";
import { IncomeCategoriesService } from "./services/income-categories.service";
import { ExpenseTypesService } from "./services/expense-types.service";
import { ExpenseCategoriesService } from "./services/expense-categories.service";
import { LimitApprovalService } from "./services/limit-approval.service";

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      PaymentMethod,
      IncomeType,
      IncomeCategory,
      ExpenseType,
      ExpenseCategory,
      LimitApproval,
    ]),
  ],
  controllers: [
    PaymentMethodsController,
    PaymentMethodsPublicController,
    IncomeTypesController,
    IncomeCategoriesController,
    ExpenseTypesController,
    ExpenseCategoriesController,
    LimitApprovalController,
  ],
  providers: [
    PaymentMethodsService,
    IncomeTypesService,
    IncomeCategoriesService,
    ExpenseTypesService,
    ExpenseCategoriesService,
    LimitApprovalService,
  ],
  exports: [
    TypeOrmModule,
    PaymentMethodsService,
    IncomeTypesService,
    IncomeCategoriesService,
    ExpenseTypesService,
    ExpenseCategoriesService,
  ],
})
export class AccountingSettingModule {}
