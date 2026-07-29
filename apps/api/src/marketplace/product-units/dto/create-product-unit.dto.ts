//===============================================================================
// D:\aruna\apps\api\src\marketplace\product-units\dto\create-product-unit.dto.ts
//===============================================================================

import { IsNotEmpty, IsOptional } from "class-validator";

export class CreateProductUnitDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  symbol?: string;

  @IsOptional()
  description?: string;
}
