//==========================================================================
// D:\aruna\apps\api\src\app-users\payments\dto\create-payment-method.dto.ts
//==========================================================================

import { IsString, IsOptional } from "class-validator";

export class CreatePaymentMethodDto {
  @IsString()
  payment_type: string;

  @IsOptional()
  @IsString()
  provider?: string;

  @IsOptional()
  @IsString()
  account_name?: string;

  @IsOptional()
  @IsString()
  account_number?: string;

  @IsOptional()
  @IsString()
  expiry_date?: string;

  @IsOptional()
  metadata?: any;
}
