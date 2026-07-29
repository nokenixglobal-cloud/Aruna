//==================================================================================
// D:\aruna\apps\api\src\marketplace\product-classes\dto\create-product-class.dto.ts
//==================================================================================

import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateProductClassDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}
