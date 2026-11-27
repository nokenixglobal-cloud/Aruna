//======================================================================================
// apps\api\src\modules\assembled-products\dto\create-assembled-product.dto.ts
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

class MaterialDto {
  @IsUUID()
  product_id: string;

  @IsOptional()
  @IsUUID()
  variant_id?: string;

  @IsNumber()
  @Min(0)
  quantity: number;

  @IsNumber()
  @Min(0)
  cost_per_unit: number;

  @IsOptional()
  @IsString()
  unit_name?: string;
}

/* ================= COSTING ================= */

class CostingDto {
  /* ================= BREAKDOWN ================= */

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

  /* ================= RESULT ================= */

  @IsNumber()
  @Min(0)
  total_cost: number;

  @IsNumber()
  @Min(0)
  margin_percent: number;

  @IsNumber()
  @Min(0)
  estimated_price: number;
}

/* ================= MAIN DTO ================= */

export class CreateAssembledProductDto {
  /* ================= RELATION ================= */

  @IsUUID()
  product_type_id: string;

  @IsOptional()
  @IsUUID()
  product_category_id?: string;

  @IsOptional()
  @IsUUID()
  brand_id?: string | null;

  @IsOptional()
  @IsUUID()
  product_unit_id?: string;

  @IsOptional()
  @IsUUID()
  pricing_unit_id?: string;

  /* ================= OWNERSHIP ================= */

  /**
   * TENANT:
   *   tenant_id = nilai tenant
   *   unit_uuid  = NULL
   *
   * UNIT:
   *   tenant_id = NULL
   *   unit_uuid  = nilai unit
   *
   * Ownership wajib XOR.
   */

  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string;

  /* ================= BASIC ================= */

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsString()
  barcode?: string;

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
  short_description?: string;

  @IsOptional()
  @IsString()
  description?: string;

  /* ================= MATERIAL ================= */

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MaterialDto)
  materials?: MaterialDto[];

  /* ================= COSTING ================= */

  @IsOptional()
  @ValidateNested()
  @Type(() => CostingDto)
  costing?: CostingDto;

  /* ================= MEDIA ================= */

  @IsOptional()
  @IsString()
  image_url?: string;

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
