//======================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\dto\create-assembled-product.dto.ts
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
  quantity: number;

  @IsNumber()
  cost_per_unit: number;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string;
 
  @IsOptional()
  @IsString()
  unit_name?: string;
}

/* ================= COSTING ================= */

class CostingDto {
  // 🔥 BREAKDOWN
  @IsOptional()
  @IsNumber()
  overhead_value?: number;

  @IsOptional()
  @IsIn(['amount', 'percent'])
  overhead_type?: 'amount' | 'percent';

  @IsOptional()
  @IsNumber()
  labor_value?: number;

  @IsOptional()
  @IsIn(['amount', 'percent'])
  labor_type?: 'amount' | 'percent';

  @IsOptional()
  @IsNumber()
  profit_value?: number;

  @IsOptional()
  @IsIn(['amount', 'percent'])
  profit_type?: 'amount' | 'percent';

  // 🔥 RESULT
  @IsNumber()
  total_cost: number;

  @IsNumber()
  margin_percent: number;

  @IsNumber()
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
  unit_uuid?: string;

  @IsOptional()
  @IsUUID()
  product_unit_id?: string;

  @IsOptional()
  @IsUUID()
  pricing_unit_id?: string;  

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
  @IsIn(['custom', 'semi_custom', 'mass_production'])
  production_type?: 'custom' | 'semi_custom' | 'mass_production';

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
  image_url?: string;

  @IsOptional()
  gallery?: any;

  /* ================= STATUS ================= */

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_published?: boolean;
}