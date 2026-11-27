//======================================================================
// apps/api/src/company/purchase-order/dto/create-purchase-order.dto.ts
//======================================================================

import {
  IsArray,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
	IsIn,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

import { Type } from "class-transformer";

/* =========================================================
   PURCHASE ORDER ITEM
========================================================= */

export class CreatePurchaseOrderItemDto {
  @IsUUID()
  product_id: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  product_name?: string;

  @IsString()
  description: string;

  @IsNumber()
  @Min(0.0001)
  quantity: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  unit?: string;

  @IsNumber()
  @Min(0)
  unit_price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  tax?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  subtotal?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

/* =========================================================
   CREATE PURCHASE ORDER
========================================================= */

export class CreatePurchaseOrderDto {
  @IsUUID()
  unit_uuid: string;

  @IsUUID()
  supplier_uuid: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  po_number?: string;

  @IsOptional()
  @IsDateString()
  po_date?: string;

  @IsOptional()
  @IsDateString()
  expected_delivery_date?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  tax?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  shipping_cost?: number;

  @IsOptional()
  @IsIn([
    "draft",
    "submitted",
    "approved",
    "rejected",
    "completed",
    "cancelled",
  ])
  status?: string;
		
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseOrderItemDto)
  items: CreatePurchaseOrderItemDto[];
}