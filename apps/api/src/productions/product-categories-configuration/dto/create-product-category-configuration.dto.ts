//=======================================================================================
// apps/api/src/productions/product-categories-configuration/dto/create-product-category-configuration.dto.ts
//=======================================================================================

import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateProductCategoryConfigurationDto {
  // ============================================================
  // OWNER
  //
  // TENANT:
  // tenant_id = VALUE
  // company_id = NULL
  // unit_uuid = NULL
  //
  // UNIT:
  // tenant_id = NULL
  // company_id = VALUE
  // unit_uuid = VALUE
  // ============================================================

  @IsOptional()
  @IsUUID("4")
  tenant_id?: string;

  @IsOptional()
  @IsUUID("4")
  company_id?: string;

  @IsOptional()
  @IsUUID("4")
  unit_uuid?: string;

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

  @IsNotEmpty()
  @IsString()
  code!: string;

  @IsNotEmpty()
  @IsString()
  name!: string;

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