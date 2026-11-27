//===============================================================
// apps\api\src\master\master-income-types\income-types.module.ts
//===============================================================

import { Module } from "@nestjs/common";

import { TypeOrmModule } from "@nestjs/typeorm";

import { IncomeType } from "./entities/income-type.entity";

import { IncomeCategory } from "../master-income-categories/entities/income-category.entity";

import { IncomeTypesController } from "./income-types.controller";

import { IncomeTypesService } from "./income-types.service";


@Module({

  imports: [
    TypeOrmModule.forFeature([
      IncomeType,
      IncomeCategory,
    ]),
  ],

  controllers: [
    IncomeTypesController,
  ],

  providers: [
    IncomeTypesService,
  ],

  exports: [
    TypeOrmModule,
    IncomeTypesService,
  ],

})

export class IncomeTypesModule {}