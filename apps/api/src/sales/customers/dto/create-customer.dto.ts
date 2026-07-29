//===================================================================
// D:\aruna\apps\api\src\sales\customers\dto\create-customer.dto.ts
//===================================================================

import {
  IsUUID,
  IsOptional,
  IsString,
  IsNumber,
  IsArray,
  IsBoolean,
} from "class-validator";

export class CreateCustomerDto {
  @IsUUID()
  unit_uuid: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsUUID()
  customer_type_id?: string;

  @IsOptional()
  @IsArray()
  tags?: string[];

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  credit_limit?: number;

  @IsOptional()
  @IsNumber()
  payment_term?: number;

  @IsOptional()
  @IsNumber()
  total_transaction?: number;

  @IsOptional()
  @IsNumber()
  loyalty_point?: number;

  @IsOptional()
  last_transaction_date?: Date;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_default?: boolean;
}