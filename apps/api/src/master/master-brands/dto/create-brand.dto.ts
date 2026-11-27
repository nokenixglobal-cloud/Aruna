//================================================================================
// apps/api/src/master/master-brands/dto/create-brand.dto.ts
//================================================================================

import {
  IsNotEmpty,
  IsOptional,
} from "class-validator";

export class CreateBrandDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  kode?: string;

  @IsOptional()
  description?: string;
}