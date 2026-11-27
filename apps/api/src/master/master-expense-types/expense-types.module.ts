//=================================================================
// apps\api\src\master\master-expense-types\expense-types.module.ts
//=================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ExpenseType } from "./entities/expense-type.entity";
import { ExpenseCategory } from "../master-expense-categories/entities/expense-category.entity";

import { ExpenseTypesController } from "./expense-types.controller";
import { ExpenseTypesService } from "./expense-types.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ExpenseType,
      ExpenseCategory,
    ]),
  ],

  controllers: [
    ExpenseTypesController,
  ],

  providers: [
    ExpenseTypesService,
  ],

  exports: [
    TypeOrmModule,
    ExpenseTypesService,
  ],
})
export class ExpenseTypesModule {}

