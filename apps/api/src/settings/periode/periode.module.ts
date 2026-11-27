//================================================================
// apps\api\src\settings\periode\periode.module.ts
//================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PeriodeController } from "../periode/periode.controller";
import { PeriodeService } from "../periode/periode.service";
import { AccountingPeriod } from "../periode/entities/accounting-period.entity";


@Module({
  imports: [
    TypeOrmModule.forFeature([
      AccountingPeriod,
    ]),
  ],
  controllers: [
    PeriodeController, 
  ],
  providers: [
    PeriodeService,
  ],
  exports: [
    PeriodeService,
  ],
})
export class PeriodeModule {}
