//=================================================================================
// apps/api/src/master/master-product-categories/dto/update-product-category.dto.ts
//=================================================================================

import {
  IsOptional,
  IsString,
  IsInt,
} from "class-validator";

export class UpdateProductCategoryDto {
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

  @IsOptional()
  @IsInt()
  sort_order?: number;
}

