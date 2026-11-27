//=================================================================
// apps\api\src\company\accounting\budgets\dto\revise-budget.dto.ts
//=================================================================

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

  @IsOptional()
  @IsUUID()
  allocation_id?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  budget_amount: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class ReviseBudgetDto {

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReviseItemDto)
  items?: ReviseItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReviseAllocationDto)
  allocations?: ReviseAllocationDto[];
}

export class ReviseAllocationDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsUUID()
  company_unit_uuid?: string | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReviseItemDto)
  items: ReviseItemDto[];
}
