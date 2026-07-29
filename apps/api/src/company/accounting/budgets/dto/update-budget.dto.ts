//==========================================================================
// D:\aruna\apps\api\src\company\accounting\budgets\dto\update-budget.dto.ts
//==========================================================================

import {
  IsOptional,
  IsString,
  IsNumber,
  IsArray,
  ValidateNested,
  IsUUID,
  Min,
} from "class-validator";

import { Type } from "class-transformer";

export class UpdateBudgetItemDto {

  @IsUUID()
  expense_category_id: string;

  @IsOptional()
  @IsUUID()
  expense_type_id?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  budget_amount: number;
}

export class UpdateBudgetDto {

  /**
   * Catatan / alasan revisi anggaran
   */
  @IsOptional()
  @IsString()
  reason?: string;

  /**
   * Revisi item anggaran
   */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateBudgetItemDto)
  items?: UpdateBudgetItemDto[];
}