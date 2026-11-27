//===============================================================================
// apps\api\src\master\master-product-units\dto\update-product-unit.dto.ts
//===============================================================================

import { IsOptional } from "class-validator";

export class UpdateProductUnitDto {
  @IsOptional()
  symbol?: string;

  @IsOptional()
  name?: string;

  @IsOptional()
  description?: string;
}