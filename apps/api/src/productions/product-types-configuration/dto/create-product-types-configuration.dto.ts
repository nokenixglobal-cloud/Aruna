//=======================================================================================
// apps/api/src/productions/product-types-configuration/dto/create-product-types-configuration.dto.ts
//=======================================================================================

import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateProductTypeConfigurationDto {
  // OWNER
  // TENANT: tenant_id terisi, company_id & unit_uuid null
  // UNIT: company_id & unit_uuid terisi, tenant_id null

  @IsOptional()
  @IsUUID("4")
  tenant_id?: string;

  @IsOptional()
  @IsUUID("4")
  company_id?: string;

  @IsOptional()
  @IsUUID("4")
  unit_uuid?: string;

  // CATEGORY CONFIGURATION
  @IsNotEmpty()
  @IsUUID("4")
  product_category_configuration_id!: string;

  // MASTER REFERENCE
  @IsOptional()
  @IsUUID("4")
  master_product_type_id?: string;

  // CUSTOM
  @IsOptional()
  @IsBoolean()
  is_custom?: boolean;

  // PRODUCT TYPE DATA
  @IsNotEmpty()
  @IsString()
  code!: string;

  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty()
  @IsString()
  icon!: string;

  // STATUS
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsInt()
  sort_order?: number;
}