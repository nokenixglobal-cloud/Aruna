//=======================================================================================
// D:\aruna\apps\api\src\company\accounting\expense-records\dto\update-expense.records.ts
//=======================================================================================

import { IsNumber, IsOptional, IsString, Min } from "class-validator";

export class UpdateExpenseRecordDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  amount?: number;

  @IsOptional()
  @IsString()
  description?: string;
}
