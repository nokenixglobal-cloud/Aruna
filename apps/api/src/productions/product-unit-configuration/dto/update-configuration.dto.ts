//=========================================================================
// apps\api\src\productions\product-unit-configuration\dto\update-configuration.dto.ts
//=========================================================================

import {
  IsBoolean,
  IsOptional,
  IsString,
} from "class-validator";

export class UpdateProductUnitConfigurationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  symbol?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}