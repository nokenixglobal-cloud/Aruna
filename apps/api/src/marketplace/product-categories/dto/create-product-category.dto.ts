//=================================================================================
// D:\aruna\apps\api\src\marketplace\product-categories\dto\create-product-category.dto.ts
//=================================================================================

import { IsOptional, IsString, IsNotEmpty, IsInt } from "class-validator";

export class CreateProductCategoryDto {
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
  @IsInt()
  sort_order?: number;
}

