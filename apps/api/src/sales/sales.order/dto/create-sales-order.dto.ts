//=============================================================
//apps\api\src\sales\sales.order\dto\create-sales-order.dto.ts
//=============================================================

import {
  IsArray,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';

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
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;
}

class PicDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;  
}

class ItemDto {
  @IsOptional()
  @IsString()
  product_type?: string;

  @IsOptional()
  @IsString()
  product_id?: string;

  @IsOptional()
  @IsString()
  assembled_template_id?: string;

  @IsOptional()
  @IsString()
  unit_id?: string;  

  @IsString()
  name: string;

  @IsNumber()
  price: number;

  @IsNumber()
  qty: number;

  @IsOptional()
  meta?: any;
}

export class CreateSalesOrderDto {
  @IsString()
  unit_id: string;

  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PicDto)
  pic?: PicDto;

  @IsOptional()
  @IsString()
  pickup_date?: string;

  @IsOptional()
  @IsString()
  pickup_time?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  total?: number;

  @IsOptional()
  @IsNumber()
  tax?: number;

  @IsOptional()
  @IsNumber()
  service?: number;  

  @IsOptional()
  @IsNumber()
  dp?: number;

  @IsOptional()
  send_to_kasir?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items: ItemDto[];
}