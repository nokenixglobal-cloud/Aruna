//==============================================================================
// D:\aruna\apps\api\src\marketplace\product-types\dto\create-product-types.dto.ts
//==============================================================================

import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateProductTypesDto {
  // 🔗 RELASI KE CATEGORY
  @IsNotEmpty()
  @IsUUID("4")
  product_category_id!: string;

  // 🆔 IDENTITAS
  @IsNotEmpty()
  @IsString()
  code!: string;

  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;
}

