//================================================================================================
// D:\aruna\apps\api\src\company\accounting\budget-allocations\budget-allocations.controller.ts
//================================================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
} from "@nestjs/common";
import { BudgetAllocationsService } from "./budget-allocations.service";
import { CreateBudgetAllocationDto } from "./dto/create-budget-allocation.dto";
import { UpdateBudgetAllocationDto } from "./dto/update-budget-allocation.dto";

@Controller("company/accounting/budget-allocations")
export class BudgetAllocationsController {
  constructor(private readonly service: BudgetAllocationsService) {}

  @Post()
  create(@Body() dto: CreateBudgetAllocationDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query("budget_id") budget_id?: string) {
    if (budget_id) {
      return this.service.findByBudget(budget_id);
    }

    return this.service.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateBudgetAllocationDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}