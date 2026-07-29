//==================================================================================
// D:\aruna\apps\api\src\company\accounting\liabilities\dto\create-liability.dto.ts
//==================================================================================

import {
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  IsObject,
} from "class-validator";

export class CreateLiabilityDto {
  @IsDateString()
  transaction_date: string;

  @IsOptional()
  @IsDateString()
  due_date?: string;

  @IsString()
  category: string;

  @IsString()
  creditor_name: string;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  cash_account_id?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsObject()
  loan_detail?: {
    tenor_month: number;
    interest_percent: number;
    scheme: string;
    total_interest: number;
    total_debt: number;
    installment_estimate: number;
  };
}
