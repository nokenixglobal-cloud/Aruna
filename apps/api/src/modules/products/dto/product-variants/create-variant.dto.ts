//==================================================================================
// D:\aruna\apps\api\src\modules\products\dto\product-variants\create-variant.dto.ts
//==================================================================================

import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsObject,
  Min,
  IsUUID,
} from 'class-validator';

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

  /* ================= UNIT & CONVERSION ================= */

  @IsOptional()
  @IsUUID()
  unit_id?: string | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  multiplier?: number;

  /* ================= PRICE & STOCK ================= */

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  // ✅ TAMBAHAN WAJIB (INI YANG ERROR TADI)
  @IsOptional()
  @IsNumber()
  @Min(0)
  cost_price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  /* ================= META ================= */

  @IsOptional()
  @IsString()
  variant_kind?: string;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsObject({ each: true })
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

  @IsOptional()
  @IsUUID()
  warehouse_id?: string;  
}