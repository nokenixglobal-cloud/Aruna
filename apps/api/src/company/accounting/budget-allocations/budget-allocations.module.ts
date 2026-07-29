//================================================================================================
// D:\aruna\apps\api\src\company\accounting\budget-allocations\budget-allocations.module.ts
//================================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BudgetAllocationsService } from "./budget-allocations.service";
import { BudgetAllocationsController } from "./budget-allocations.controller";
import { BudgetAllocation } from "./entities/budget-allocation.entity";

@Module({
  imports: [TypeOrmModule.forFeature([BudgetAllocation])],
  controllers: [BudgetAllocationsController],
  providers: [BudgetAllocationsService],
  exports: [BudgetAllocationsService],
})
export class BudgetAllocationsModule {}