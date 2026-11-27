//================================================================================
// apps/api/src/master/master-brands/dto/update-brand.dto.ts
//================================================================================

import {
  IsOptional,
} from "class-validator";

export class UpdateBrandDto {
  @IsOptional()
  name?: string;

  @IsOptional()
  kode?: string;

  @IsOptional()
  description?: string;
}