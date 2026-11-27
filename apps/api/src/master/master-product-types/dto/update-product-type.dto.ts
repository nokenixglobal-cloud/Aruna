//=======================================================================
// apps/api/src/master/master-product-types/dto/update-product-type.dto.ts
//=======================================================================

import {
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class UpdateProductTypeDto {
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
  
  @IsOptional()
  @IsString()
  icon?: string;  
}

