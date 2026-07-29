//==========================================================================
// D:\aruna\apps\api\src\app-users\payments\dto\update-payment-method.dto.ts
//==========================================================================

import { IsOptional, IsString, IsBoolean } from "class-validator";

export class UpdatePaymentMethodDto {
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
  @IsBoolean()
  is_primary?: boolean;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  metadata?: any;
}
