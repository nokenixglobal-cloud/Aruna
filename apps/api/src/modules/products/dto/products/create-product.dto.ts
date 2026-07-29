//==========================================================================
// D:\aruna\apps\api\src\modules\products\dto\products\create-product.dto.ts
//==========================================================================

import {
  IsString,
  IsUUID,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsObject,
  Min,
  IsUrl,
  IsIn,
} from 'class-validator';

export class CreateProductDto {
  /* ================= RELATION ================= */

  @IsUUID()
  product_type_id: string;

  @IsOptional()
  @IsUUID()
  product_category_id?: string | null;

  @IsOptional()
  @IsUUID()
  brand_id?: string | null;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  @IsOptional()
  @IsUUID()
  base_unit_id?: string | null;  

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

  @IsOptional()
  units?: {
    unit_id: string;
    price: number;
    cost_price: number;
    barcode?: string;
    conversion?: number;
    is_base?: boolean;
  }[];

  @IsOptional()
  @IsNumber()
  opening_stock?: number;  
}