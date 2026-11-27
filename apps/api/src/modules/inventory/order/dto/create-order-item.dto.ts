//======================================================================
// apps/api/src/modules/inventory/order/dto/create-order-item.dto.ts
//======================================================================

import {
  IsArray,
  IsDateString,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from "class-validator";

import { Type } from "class-transformer";

import {
  CreateOrderItemAssembledSpecDto,
} from "./create-order-item-assembled-spec.dto";

export class CreateOrderItemDto {
  //====================================================================
  // PRODUCT
  //====================================================================

  @IsOptional()
  @IsString()
  product_type?: string;

  @IsOptional()
  @IsUUID()
  product_id?: string | null;

  @IsOptional()
  @IsUUID()
  variant_id?: string | null;

  @IsOptional()
  @IsUUID()
  assembled_id?: string | null;

  @IsString()
  name: string;

  //====================================================================
  // OWNERSHIP
  //====================================================================

  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  //====================================================================
  // QUANTITY / PRICE
  //====================================================================

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  quantity?: number;

  // Kompatibilitas dengan request lama
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  qty?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  base_price?: number;

  // Kompatibilitas dengan request lama
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  total_price?: number;

  //====================================================================
  // META
  //====================================================================

  @IsOptional()
  @IsObject()
  meta_json?: Record<string, any>;

  // Kompatibilitas dengan request lama
  @IsOptional()
  @IsObject()
  meta?: Record<string, any>;

  //====================================================================
  // PRODUCTION
  //====================================================================

  @IsOptional()
  @IsString()
  production_status?: string;

  @IsOptional()
  @IsDateString()
  production_started_at?: string | null;

  @IsOptional()
  @IsDateString()
  production_finished_at?: string | null;

  @IsOptional()
  @IsUUID()
  production_pic?: string | null;

  @IsOptional()
  @IsDateString()
  production_deadline?: string | null;

  @IsOptional()
  @IsString()
  production_notes?: string | null;

  @IsOptional()
  @IsString()
  priority_level?: string;

  //====================================================================
  // QUALITY CONTROL
  //====================================================================

  @IsOptional()
  @IsString()
  qc_status?: string;

  @IsOptional()
  @IsDateString()
  qc_checked_at?: string | null;

  //====================================================================
  // PACKING
  //====================================================================

  @IsOptional()
  @IsString()
  packing_status?: string;

  @IsOptional()
  @IsDateString()
  packed_at?: string | null;

  @IsOptional()
  @IsDateString()
  delivered_at?: string | null;

  //====================================================================
  // ASSEMBLED SPEC
  //====================================================================

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(
    () =>
      CreateOrderItemAssembledSpecDto,
  )
  assembled_spec?: CreateOrderItemAssembledSpecDto;

  //====================================================================
  // KOMPATIBILITAS NAMA LAMA
  //====================================================================

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(
    () =>
      CreateOrderItemAssembledSpecDto,
  )
  assembled_specs?: CreateOrderItemAssembledSpecDto;
}