//=================================================================================
// D:\aruna\apps\api\src\marketplace\product-categories\dto\update-product-category.dto.ts
//=================================================================================

import { IsOptional, IsString, IsUUID, IsInt } from "class-validator";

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
  @IsInt()
  sort_order?: number;
}

