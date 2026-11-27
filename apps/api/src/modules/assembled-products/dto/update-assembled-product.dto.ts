//======================================================================================
// apps\api\src\modules\assembled-products\dto\update-assembled-product.dto.ts
//======================================================================================

import {
  IsUUID,
  IsString,
  IsOptional,
  IsIn,
  IsBoolean,
  IsNumber,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';

/* ================= MATERIAL ================= */

class UpdateMaterialDto {
  @IsOptional()
  @IsUUID()
  product_id?: string;

  @IsOptional()
  @IsUUID()
  variant_id?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cost_per_unit?: number;

  @IsOptional()
  @IsString()
  unit_name?: string | null;
}

/* ================= COSTING ================= */

class UpdateCostingDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  overhead_value?: number;

  @IsOptional()
  @IsIn(['amount', 'percent'])
  overhead_type?: 'amount' | 'percent';

  @IsOptional()
  @IsNumber()
  @Min(0)
  labor_value?: number;

  @IsOptional()
  @IsIn(['amount', 'percent'])
  labor_type?: 'amount' | 'percent';

  @IsOptional()
  @IsNumber()
  @Min(0)
  profit_value?: number;

  @IsOptional()
  @IsIn(['amount', 'percent'])
  profit_type?: 'amount' | 'percent';

  @IsOptional()
  @IsNumber()
  @Min(0)
  total_cost?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  margin_percent?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  estimated_price?: number;
}

/* ================= MAIN DTO ================= */

export class UpdateAssembledProductDto {
  /* ================= RELATION ================= */

  @IsOptional()
  @IsUUID()
  product_type_id?: string;

  @IsOptional()
  @IsUUID()
  product_category_id?: string | null;

  @IsOptional()
  @IsUUID()
  brand_id?: string | null;

  @IsOptional()
  @IsUUID()
  product_unit_id?: string | null;

  @IsOptional()
  @IsUUID()
  pricing_unit_id?: string | null;

  /*
   * tenant_id / unit_uuid TIDAK BOLEH diubah melalui update.
   * Ownership mengikuti scope parent yang sudah ada.
   */

  /* ================= BASIC ================= */

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  sku?: string | null;

  @IsOptional()
  @IsString()
  barcode?: string | null;

  @IsOptional()
  @IsIn([
    'custom',
    'semi_custom',
    'mass_production',
  ])
  production_type?:
    | 'custom'
    | 'semi_custom'
    | 'mass_production';

  @IsOptional()
  @IsString()
  short_description?: string | null;

  @IsOptional()
  @IsString()
  description?: string | null;

  /* ================= MATERIAL ================= */

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateMaterialDto)
  materials?: UpdateMaterialDto[];

  /* ================= COSTING ================= */

  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateCostingDto)
  costing?: UpdateCostingDto;

  /* ================= MEDIA ================= */

  @IsOptional()
  @IsString()
  image_url?: string | null;

  @IsOptional()
  @IsArray()
  gallery?: string[];

  /* ================= STATUS ================= */

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_published?: boolean;
}
