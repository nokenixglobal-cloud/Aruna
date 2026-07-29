//==========================================================================
// D:\aruna\apps\api\src\company\accounting\budgets\dto\create-budget.dto.ts
//==========================================================================

import {
  IsArray,
  IsOptional,
  IsString,
  IsUUID,
  IsNumber,
  ValidateNested,
  Min,
} from "class-validator";

import { Type } from "class-transformer";

export class CreateBudgetItemDto {

  @IsUUID()
  expense_category_id: string;

  @IsOptional()
  @IsUUID()
  expense_type_id?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  budget_amount: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateBudgetAllocationDto {

  @IsString()
  name: string;

  @IsOptional()
  @IsUUID()
  company_unit_uuid?: string | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBudgetItemDto)
  items: CreateBudgetItemDto[];
}

export class CreateBudgetDto {

  @IsUUID()
  accounting_period_id: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBudgetAllocationDto)
  allocations: CreateBudgetAllocationDto[];
}