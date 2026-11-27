//=============================================================================
// apps\api\src\productions\products\dto\product-variants\create-variant.dto.ts
//=============================================================================

import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsObject,
  IsArray,
  ValidateNested,
  Min,
  IsUUID,
} from 'class-validator';

import { Type } from 'class-transformer';

/* =========================================================
 * VARIANT UNIT
 * ========================================================= */

export class CreateVariantUnitDto {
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

/* =========================================================
 * CREATE VARIANT
 * ========================================================= */

export class CreateVariantDto {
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

  /* ================= BASE UNIT ================= */

  /**
   * Base unit mengikuti inventory.products.base_unit_id.
   * Tidak disimpan di product_variants.
   */
  @IsOptional()
  @IsUUID()
  base_unit_id?: string | null;

  /* ================= PRICE ================= */

  /**
   * Harga jual variant pada base unit.
   * Akan disimpan ke:
   * inventory.product_variants.price
   *
   * dan juga menjadi harga default di:
   * inventory.product_unit_prices.price
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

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

  /**
   * Harga modal variant pada base unit.
   * Tidak disimpan ke product_variants.
   * Disimpan ke inventory.product_unit_prices.cost_price.
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  cost_price?: number;

  /* ================= STOCK ================= */

  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  min_stock?: number;

  /* ================= CONVERSION ================= */

  @IsOptional()
  @IsBoolean()
  useConversion?: boolean;

  /* ================= UNITS ================= */

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateVariantUnitDto)
  units?: CreateVariantUnitDto[];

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

  /* ================= OPENING STOCK ================= */

  @IsOptional()
  @IsNumber()
  @Min(0)
  opening_stock?: number;

  /* ================= WAREHOUSE / SHOWCASE ================= */

  @IsOptional()
  @IsUUID()
  warehouse_id?: string | null;

  @IsOptional()
  @IsUUID()
  showcase_id?: string | null;
}
