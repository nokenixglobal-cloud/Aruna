//=============================================================
// apps\api\src\sales\sales.order\dto\create-sales-order.dto.ts
//=============================================================

import {
  IsArray,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from "class-validator";

import { Type } from "class-transformer";

// =============================================================
// CUSTOMER
// =============================================================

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

// =============================================================
// PIC
// =============================================================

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

// =============================================================
// ITEM
// =============================================================

class ItemDto {
  @IsOptional()
  @IsString()
  product_type?: string;

  @IsOptional()
  @IsString()
  product_id?: string;

  @IsOptional()
  @IsString()
  assembled_id?: string;

  @IsOptional()
  @IsString()
  unit_id?: string;

  // -----------------------------------------------------------
  // OWNERSHIP
  // -----------------------------------------------------------

  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  // -----------------------------------------------------------
  // ITEM DATA
  // -----------------------------------------------------------

  @IsString()
  name: string;

  @IsNumber()
  price: number;

  @IsNumber()
  qty: number;

  @IsOptional()
  meta?: any;
}

// =============================================================
// CREATE SALES ORDER
// =============================================================

export class CreateSalesOrderDto {
  // -----------------------------------------------------------
  // ORDER OWNERSHIP / UNIT
  // -----------------------------------------------------------

  @IsString()
  unit_id: string;

  // -----------------------------------------------------------
  // CUSTOMER
  // -----------------------------------------------------------

  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  // -----------------------------------------------------------
  // PIC
  // -----------------------------------------------------------

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PicDto)
  pic?: PicDto;

  // -----------------------------------------------------------
  // PICKUP
  // -----------------------------------------------------------

  @IsOptional()
  @IsString()
  pickup_date?: string;

  @IsOptional()
  @IsString()
  pickup_time?: string;

  // -----------------------------------------------------------
  // NOTES
  // -----------------------------------------------------------

  @IsOptional()
  @IsString()
  notes?: string;

  // -----------------------------------------------------------
  // FINANCIAL
  // -----------------------------------------------------------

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

  // -----------------------------------------------------------
  // KASIR
  // -----------------------------------------------------------

  @IsOptional()
  send_to_kasir?: boolean;

  // -----------------------------------------------------------
  // ITEMS
  // -----------------------------------------------------------

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items: ItemDto[];
}
