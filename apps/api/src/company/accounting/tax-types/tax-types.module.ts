//=======================================================================================
// apps/api/src/company/accounting/tax-types/tax-types.module.ts
//=======================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { TaxType } from "./entities/tax-type.entity";
import { TaxTypesService } from "./tax-types.service";
import { TaxTypesController } from "./tax-types.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TaxType,
    ]),
  ],

  controllers: [
    TaxTypesController,
  ],

  providers: [
    TaxTypesService,
  ],

  exports: [
    TaxTypesService,
  ],
})
export class TaxTypesModule {}