//=======================================================================================
// D:\aruna\apps\api\src\modules\products\dto\product-variants\bulk-upsert-variant.dto.ts
//=======================================================================================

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

export class BulkVariantItemDto {
  /* ================= IDENTIFIER ================= */

  @IsOptional()
  @IsUUID()
  id?: string; // ada → update | kosong → create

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

  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  /* ================= META ================= */

  @IsOptional()
  @IsString()
  variant_kind?: string; // warna | ukuran | dimensi

  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class BulkUpsertVariantDto {
  @IsUUID()
  product_id: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkVariantItemDto)
  variants: BulkVariantItemDto[];
}
