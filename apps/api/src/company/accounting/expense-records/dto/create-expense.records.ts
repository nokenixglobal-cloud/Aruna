//=======================================================================================
// D:\aruna\apps\api\src\company\accounting\expense-records\dto\create-expense.records.ts
//=======================================================================================

import { IsUUID, IsOptional, IsNumber, IsString, IsDateString, IsBoolean } from "class-validator";

export class CreateExpenseRecordDto {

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