// ====================================================================
// D:\aruna\apps\api\src\sales\sales.transactions\dto\create-pos-checkout.dto.ts
// ====================================================================

import {
  IsArray,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
  IsUUID,
} from 'class-validator';

import { Type } from 'class-transformer';
import { PaymentDto } from './payment.dto';
import { PosItemDto } from './pos-item.dto';

class CustomerDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  email?: string;  
}

class TotalsDto {
  @IsNumber()
  subtotal: number;

  @IsNumber()
  discount: number;

  @IsNumber()
  tax: number;

  @IsNumber()
  service: number;

  @IsNumber()
  grand_total: number;
}

export class CreatePosCheckoutDto {
  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  @IsObject()
  @ValidateNested()
  @Type(() => PaymentDto)
  payment: PaymentDto;

  @IsObject()
  @ValidateNested()
  @Type(() => TotalsDto)
  totals: TotalsDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PosItemDto)
  items: PosItemDto[];

  @IsOptional()
  @IsUUID()
  order_id?: string;  
}