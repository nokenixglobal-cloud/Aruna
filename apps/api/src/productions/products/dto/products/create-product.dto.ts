//=====================================================================
// apps\api\src\productions\products\dto\products\create-product.dto.ts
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
  IsUrl,
  IsIn,
  IsDateString,
} from 'class-validator';

import { Type } from 'class-transformer';

/* ================================================================
 * SIMPLE PRODUCT UNIT
 * ================================================================ */

export class CreateProductUnitDto {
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
 * CREATE PRODUCT
 * ================================================================ */

export class CreateProductDto {
  /* ================= RELATION ================= */

  /**
   * Tenant scope.
   *
   * Untuk tenant product, wajib diisi.
   * Untuk company/unit product, null.
   */
  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  @IsUUID()
  product_type_id: string;

  @IsOptional()
  @IsUUID()
  product_category_id?: string | null;

  @IsOptional()
  @IsUUID()
  brand_id?: string | null;

  /**
   * Company / unit scope.
   *
   * Untuk tenant product, biasanya null.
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

  @IsString()
  name: string;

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

  /* ================= PRICE ================= */

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cost_price?: number | null;

  @IsOptional()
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

  /* ================= UI FLAGS ================= */

  @IsOptional()
  @IsBoolean()
  use_variant?: boolean;

  /* ================= BRAND & CODE ================= */

  @IsOptional()
  @IsString()
  brand?: string | null;

  @IsOptional()
  @IsString()
  barcode?: string | null;

  /* ================= DISCOUNT ================= */

  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number | null;

  /* ================= SUPPLIER ================= */

  @IsOptional()
  @IsUUID()
  supplier_uuid?: string | null;

  /* ================= STOCK ================= */

  @IsOptional()
  @IsBoolean()
  is_unlimited_stock?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  min_stock?: number | null;

  /* ================= CONDITION ================= */

  @IsOptional()
  @IsIn(['baru', 'bekas', 'rekondisi'])
  condition?: string;

  /* ================= STATUS ================= */

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_published?: boolean;

  /* ================= MEDIA ================= */

  @IsOptional()
  @IsUrl()
  video_url?: string | null;

  /* ================= META ================= */

  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @IsOptional()
  @IsObject()
  dimension?: Record<string, any>;

  /* ================= SIMPLE PRODUCT UNITS ================= */

  /**
   * Unit pricing untuk product tanpa variant.
   *
   * Database:
   * product_unit_prices.variant_id IS NULL
   */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductUnitDto)
  units?: CreateProductUnitDto[];

  /* ================= OPENING STOCK ================= */

  @IsOptional()
  @IsNumber()
  @Min(0)
  opening_stock?: number;
}
