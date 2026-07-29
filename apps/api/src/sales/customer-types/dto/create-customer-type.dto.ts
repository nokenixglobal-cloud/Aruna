//===========================================================================
// D:\aruna\apps\api\src\sales\customer-types\dto\create-customer-type.dto.ts
//===========================================================================

import { IsString, IsOptional, IsNumber, IsBoolean } from "class-validator";

export class CreateCustomerTypeDto {

  @IsString()
  unit_uuid: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  default_discount?: number;

  @IsOptional()
  @IsNumber()
  credit_limit?: number;

  @IsOptional()
  @IsNumber()
  payment_term?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}