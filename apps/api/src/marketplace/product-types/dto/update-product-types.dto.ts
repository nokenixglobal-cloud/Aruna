//==============================================================================
// D:\aruna\apps\api\src\marketplace\product-types\dto\update-product-types.dto.ts
//==============================================================================

import {
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class UpdateProductTypesDto {
  // 🔗 PINDAH CATEGORY (OPSIONAL)
  @IsOptional()
  @IsUUID("4")
  product_category_id?: string;

  // 🆔 IDENTITAS
  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
