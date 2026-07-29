//================================================================
// D:\aruna\apps\api\src\modules\inventory\dto\create-order.dto.ts
//================================================================

import {
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  ValidateNested,
  IsBoolean,
  IsEmail,
  IsDateString,
  IsObject,
} from "class-validator";
import { Type } from "class-transformer";

/* =========================================================
   ITEM
========================================================= */
export class CreateOrderItemDto {
  @IsString()
  product_id: string;

  @IsString()
  name: string;

  @IsNumber()
  price: number;

  @IsNumber()
  qty: number;

  @IsOptional()
  meta: any;
}

/* =========================================================
   CUSTOMER
========================================================= */
export class CreateOrderCustomerDto {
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
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;
}

/* =========================================================
   PIC / MANPOWER
========================================================= */
export class CreateOrderPicDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsOptional()
  @IsString()
  name?: string;
}

/* =========================================================
   MAIN DTO
========================================================= */
export class CreateOrderDto {
  @IsString()
  unit_id: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateOrderCustomerDto)
  customer?: CreateOrderCustomerDto;

  @IsNumber()
  total: number;

  @IsOptional()
  @IsNumber()
  dp?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsBoolean()
  send_to_kasir?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateOrderPicDto)
  pic?: CreateOrderPicDto;

  @IsOptional()
  @IsDateString()
  pickup_date?: string;

  @IsOptional()
  @IsString()
  pickup_time?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}