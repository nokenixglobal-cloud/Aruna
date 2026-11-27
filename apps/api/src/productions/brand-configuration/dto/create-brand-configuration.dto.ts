//==========================================================================================
// apps/api/src/productions/brand-configuration/dto/create-brand-configuration.dto.ts
//==========================================================================================

import {
  IsNotEmpty,
  IsOptional,
} from "class-validator";

export class CreateBrandConfigurationDto {
  @IsNotEmpty({
    message: "name wajib diisi",
  })
  name: string;

  @IsOptional()
  kode?: string;

  @IsOptional()
  description?: string;
}