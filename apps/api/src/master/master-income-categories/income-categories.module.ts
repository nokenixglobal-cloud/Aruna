//=========================================================================
// apps\api\src\master\master-income-categories\income-categories.module.ts
//=========================================================================

import { Module } from "@nestjs/common";

import { TypeOrmModule } from "@nestjs/typeorm";

import { IncomeCategory } from "./entities/income-category.entity";

import { IncomeType } from "../master-income-types/entities/income-type.entity";

import { IncomeCategoriesController } from "./income-categories.controller";

import { IncomeCategoriesService } from "./income-categories.service";


@Module({

  imports: [
    TypeOrmModule.forFeature([
      IncomeCategory,
      IncomeType,
    ]),
  ],

  controllers: [
    IncomeCategoriesController,
  ],

  providers: [
    IncomeCategoriesService,
  ],

  exports: [
    TypeOrmModule,
    IncomeCategoriesService,
  ],

})

export class IncomeCategoriesModule {}