//=================================================================================
// apps/api/src/master/master-product-categories/dto/create-product-category.dto.ts
//=================================================================================

import {
  IsOptional,
  IsString,
  IsNotEmpty,
  IsInt,
} from "class-validator";

export class CreateProductCategoryDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsNotEmpty()
  @IsString()
  name!: string;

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

