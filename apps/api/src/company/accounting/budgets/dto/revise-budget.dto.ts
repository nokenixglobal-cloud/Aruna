//==========================================================================
// D:\aruna\apps\api\src\company\accounting\budgets\dto\revise-budget.dto.ts
//==========================================================================

import {
  IsArray,
  ValidateNested,
  IsUUID,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

import { Type } from "class-transformer";

export class ReviseItemDto {

  @IsUUID()
  expense_category_id: string;

  @IsUUID()
  expense_type_id: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  budget_amount: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class ReviseBudgetDto {

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReviseItemDto)
  items: ReviseItemDto[];
}