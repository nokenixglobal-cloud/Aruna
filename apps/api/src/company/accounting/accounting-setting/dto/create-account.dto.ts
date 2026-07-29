//======================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\create-account.dto.ts
//======================================================================================

import { IsNotEmpty, IsString, IsOptional } from "class-validator";

export class CreateAccountDto {

  @IsNotEmpty()
  @IsString()
  accountType: string;

  @IsNotEmpty()
  @IsString()
  accountName: string;

  @IsNotEmpty()
  @IsString()
  accountCode: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  accountHolderName?: string;

  @IsOptional()
  @IsString()
  bankName?: string;

  @IsOptional()
  @IsString()
  accountNumber?: string;

  @IsOptional()
  @IsString()
  bankLogo?: string;
}
