//=======================================================================================
// apps/api/src/productions/product-categories-configuration/dto/update-product-category-configuration.dto.ts
//=======================================================================================

import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class UpdateProductCategoryConfigurationDto {
  // ============================================================
  // MASTER REFERENCE
  // ============================================================

  @IsOptional()
  @IsUUID("4")
  master_product_category_id?: string;

  // ============================================================
  // CUSTOM
  // ============================================================

  @IsOptional()
  @IsBoolean()
  is_custom?: boolean;

  // ============================================================
  // CATEGORY DATA
  // ============================================================

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  icon?: string;
    
  // ============================================================
  // STATUS
  // ============================================================

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsInt()
  sort_order?: number;
}