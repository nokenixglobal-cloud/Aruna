//===========================================================================
// apps\api\src\master\master-expense-categories\expense-categories.module.ts
//===========================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ExpenseCategory } from "./entities/expense-category.entity";
import { ExpenseType } from "../master-expense-types/entities/expense-type.entity";

import { ExpenseCategoriesController } from "./expense-categories.controller";
import { ExpenseCategoriesService } from "./expense-categories.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ExpenseCategory,
      ExpenseType,
    ]),
  ],

  controllers: [
    ExpenseCategoriesController,
  ],

  providers: [
    ExpenseCategoriesService,
  ],

  exports: [
    TypeOrmModule,
    ExpenseCategoriesService,
  ],
})
export class ExpenseCategoriesModule {}

