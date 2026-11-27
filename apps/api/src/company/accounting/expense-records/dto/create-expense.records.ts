//==============================================================================
// apps\api\src\company\accounting\expense-records\dto\create-expense.records.ts
//==============================================================================

import { IsUUID, IsOptional, IsNumber, IsString, IsDateString, IsBoolean, IsIn } from "class-validator";

export class CreateExpenseRecordDto {

  @IsOptional()
  @IsUUID()
  fund_request_id?: string;

  @IsOptional()
  @IsUUID()
  budget_id?: string;

  @IsOptional()
  @IsUUID()
  budget_item_id?: string;

  @IsOptional()
  @IsUUID()
  allocation_id?: string;

  @IsOptional()
  @IsIn(["request", "direct"])
  source?: "request" | "direct";

  @IsUUID()
  expense_category_id: string;

  @IsUUID()
  @IsOptional()
  expense_type_id?: string;

  @IsOptional()
  @IsBoolean()
  is_asset?: boolean;

  @IsOptional()
  @IsUUID()
  asset_category_id?: string;

  @IsUUID()
  cash_account_id: string;

  @IsString()
  payment_method_code: string;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  reference_no?: string;

  @IsDateString()
  date: string;
}
