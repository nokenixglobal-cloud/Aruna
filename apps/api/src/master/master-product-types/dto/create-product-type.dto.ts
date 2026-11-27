//=======================================================================
// apps/api/src/master/master-product-types/dto/create-product-type.dto.ts
//=======================================================================

import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateProductTypeDto {
  // 🔗 RELASI KE MASTER CATEGORY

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

  @IsOptional()
  @IsString()
  icon?: string;

}

