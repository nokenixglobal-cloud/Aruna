//================================================================================================
// D:\aruna\apps\api\src\company\accounting\budget-allocations\dto\create-budget-allocation.dto.ts
//================================================================================================

import {
  IsUUID,
  IsOptional,
  IsString,
  MaxLength,
  IsArray,
  ValidateNested,
  IsDefined,
  IsNumber,
} from "class-validator";
import { Type } from "class-transformer";

class BudgetAllocationItemDto {
  @IsUUID()
  expense_category_id: string;

  @IsUUID()
  expense_type_id: string;

  @Type(() => Number)
  @IsNumber()
  budget_amount: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateBudgetAllocationDto {
  @IsUUID()
  budget_id: string;

  @IsOptional()
  @IsUUID()
  company_unit_uuid?: string;

  @IsString()
  @MaxLength(150)
  name: string;

  @IsDefined()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BudgetAllocationItemDto)
  items: BudgetAllocationItemDto[];
}