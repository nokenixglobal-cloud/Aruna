//==============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\create-opening-balance.dto.ts
//==============================================================================================

import { IsUUID, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateOpeningBalanceDto {
  @IsUUID()
  cash_account_id: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsString()
  description?: string;
}
