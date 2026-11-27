//=====================================================================
// apps\api\src\productions\products\dto\products\update-product.dto.ts
//=====================================================================

import {
  IsString,
  IsUUID,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsObject,
  IsArray,
  ValidateNested,
  Min,
  IsIn,
  IsUrl,
  IsDateString,
} from 'class-validator';

import { Type } from 'class-transformer';

/* ================================================================
 * SIMPLE PRODUCT UNIT
 * ================================================================ */

export class UpdateProductUnitDto {
  @IsUUID()
  unit_id: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsNumber()
  @Min(0)
  cost_price: number;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  conversion?: number;

  @IsOptional()
  @IsBoolean()
  is_base?: boolean;
}

/* ================================================================
 * UPDATE PRODUCT
 * ================================================================ */

export class UpdateProductDto {
  /* ================= RELATION ================= */

  /**
   * Tenant scope.
   *
   * Untuk tenant product, diisi dengan tenant UUID.
   * Untuk company/unit product, null.
   */
  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  @IsOptional()
  @IsUUID()
  product_type_id?: string | null;

  @IsOptional()
  @IsUUID()
  product_category_id?: string | null;

  @IsOptional()
  @IsUUID()
  brand_id?: string | null;

  /**
   * Company / unit scope.
   *
   * Tidak menggunakan unit_id.
   * Scope company menggunakan unit_uuid.
   */
  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  /**
   * Product-level base unit.
   */
  @IsOptional()
  @IsUUID()
  base_unit_id?: string | null;

  /** Berat produk dalam kilogram, termasuk nilai desimal. */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  weight?: number | null;

  @IsOptional()
  @IsUUID()
  showcase_id?: string | null;

  @IsOptional()
  @IsUUID()
  warehouse_id?: string | null;

  /* ================= BASIC ================= */

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  sku?: string | null;

  @IsOptional()
  @IsString()
  short_description?: string | null;

  @IsOptional()
  @IsString()
  description?: string | null;

  /* ================= PRICE MODE ================= */

  @IsOptional()
  @IsIn(['SINGLE', 'VARIANT', 'NONE'])
  price_mode?: 'SINGLE' | 'VARIANT' | 'NONE';

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  use_variant?: boolean;

  /* ================= PRICE ================= */

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cost_price?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discount_price?: number | null;

  @IsOptional()
  @IsIn(['none', 'percent', 'amount'])
  discount_type?: 'none' | 'percent' | 'amount';

  @IsOptional()
  @IsDateString()
  discount_start_at?: string | null;

  @IsOptional()
  @IsDateString()
  discount_end_at?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discount?: number | null;

  /* ================= STOCK ================= */

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  is_unlimited_stock?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  stock?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_stock?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  opening_stock?: number;

  /* ================= CONDITION ================= */

  @IsOptional()
  @IsIn(['baru', 'bekas', 'rekondisi'])
  condition?: string;

  /* ================= STATUS ================= */

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  is_published?: boolean;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  is_featured?: boolean;

  /* ================= BRAND & CODE ================= */

  @IsOptional()
  @IsString()
  barcode?: string | null;

  @IsOptional()
  @IsString()
  brand?: string | null;

  @IsOptional()
  @IsString()
  brand_name?: string | null;

  /* ================= SUPPLIER ================= */

  @IsOptional()
  @IsUUID()
  supplier_uuid?: string | null;

  /* ================= MEDIA ================= */

  @IsOptional()
  @IsString()
  image_url?: string | null;

  @IsOptional()
  @IsUrl()
  video_url?: string | null;

  /* ================= SIMPLE PRODUCT UNITS ================= */

  /**
   * Unit pricing untuk simple product.
   *
   * Database:
   * product_unit_prices.variant_id IS NULL
   */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateProductUnitDto)
  units?: UpdateProductUnitDto[];

  /* ================= META ================= */

  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @IsOptional()
  @IsObject()
  dimension?: Record<string, any>;
}
