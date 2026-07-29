//=============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\create-payment-method.dto.ts
//=============================================================================================

import { IsNotEmpty, IsString, IsOptional } from "class-validator";

export class CreatePaymentMethodDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsOptional()
  @IsString()
  description?: string;
}
