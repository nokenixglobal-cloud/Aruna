//=========================================================================
// apps\api\src\productions\product-unit-configuration\dto\create-configuration.dto.ts
//=========================================================================

import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
  IsArray,
} from "class-validator";

import {
  Type,
} from "class-transformer";

// =====================================================
// SAVE CONFIGURATION ITEM
// =====================================================

export class SaveProductUnitConfigurationItemDto {

  @IsUUID()
  @IsOptional()
  id?: string;

  @IsUUID()
  @IsOptional()
  master_product_unit_id?: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  symbol?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

// =====================================================
// SAVE PRODUCT UNIT CONFIGURATION
//
// Digunakan oleh:
//
// PUT /tenant/:tenantId/product-units/configuration
// PUT /unit/:unitUuid/product-units/configuration
// =====================================================

export class SaveProductUnitConfigurationDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SaveProductUnitConfigurationItemDto)
  unit_ids: SaveProductUnitConfigurationItemDto[];
}

// =====================================================
// CREATE CUSTOM CONFIGURATION
// =====================================================

export class CreateProductUnitConfigurationDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  symbol?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsUUID()
  master_product_unit_id?: string;
}