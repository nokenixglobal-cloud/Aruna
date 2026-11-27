//==================================================================================
// apps\api\src\productions\products\dto\product-variants\bulk-upsert-variant.dto.ts
//==================================================================================

import {
  IsArray,
  ValidateNested,
  IsUUID,
  IsOptional,
  IsString,
  IsNumber,
  IsBoolean,
  IsObject,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';

/* =====================================================
 * VARIANT UNIT
 * ===================================================== */

export class BulkVariantUnitDto {
  @IsUUID()
  unit_id: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  conversion?: number;

  @IsOptional()
  @IsString()
  sku?: string | null;

  @IsOptional()
  @IsString()
  barcode?: string | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cost_price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsBoolean()
  is_base?: boolean;
}

/* =====================================================
 * BULK VARIANT ITEM
 * ===================================================== */

export class BulkVariantItemDto {
  /* ================= IDENTIFIER ================= */

  @IsOptional()
  @IsUUID()
  id?: string;

  /* ================= BASIC ================= */

  @IsOptional()
  @IsString()
  name?: string | null;

  @IsOptional()
  @IsString()
  sku?: string | null;

  @IsOptional()
  @IsString()
  barcode?: string | null;

  /* ================= WAREHOUSE / SHOWCASE ================= */

  @IsUUID()
  warehouse_id: string;

  @IsOptional()
  @IsUUID()
  showcase_id?: string | null;

  /* ================= BASE UNIT ================= */

  @IsOptional()
  @IsUUID()
  base_unit_id?: string | null;

  /* ================= PRICE ================= */

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discount_price?: number | null;

  @IsOptional()
  @IsString()
  discount_start_at?: string | null;

  @IsOptional()
  @IsString()
  discount_end_at?: string | null;

  @IsNumber()
  @Min(0)
  cost_price: number;

  /* ================= STOCK ================= */

  @IsNumber()
  @Min(0)
  stock: number;

  @IsNumber()
  @Min(0)
  min_stock: number;

  /* ================= CONVERSION ================= */

  @IsOptional()
  @IsBoolean()
  useConversion?: boolean;

  /* ================= UNITS ================= */

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkVariantUnitDto)
  units?: BulkVariantUnitDto[];

  /* ================= META ================= */

  @IsOptional()
  @IsString()
  variant_kind?: string | null;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

/* =====================================================
 * BULK UPSERT
 * ===================================================== */

export class BulkUpsertVariantDto {
  @IsUUID()
  product_id: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkVariantItemDto)
  variants: BulkVariantItemDto[];
}
