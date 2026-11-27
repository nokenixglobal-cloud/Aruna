//=======================================================================================
// apps/api/src/productions/product-types-configuration/dto/update-product-types-configuration.dto.ts
//=======================================================================================

import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class UpdateProductTypeConfigurationDto {
  // CATEGORY CONFIGURATION
  @IsOptional()
  @IsUUID("4")
  product_category_configuration_id?: string;

  // MASTER REFERENCE
  @IsOptional()
  @IsUUID("4")
  master_product_type_id?: string;

  // CUSTOM
  @IsOptional()
  @IsBoolean()
  is_custom?: boolean;

  // PRODUCT TYPE DATA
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
  // STATUS
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsInt()
  sort_order?: number;
}