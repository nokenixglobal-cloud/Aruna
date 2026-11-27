//==========================================================================================
// apps/api/src/productions/brand-configuration/dto/update-brand-configuration.dto.ts
//==========================================================================================

import {
  IsNotEmpty,
  IsOptional,
  IsUUID,
} from "class-validator";

export class UpdateBrandConfigurationDto {
  @IsOptional()
  @IsUUID("4", {
    message:
      "master_brand_id harus UUID v4 valid",
  })
  master_brand_id?: string;

  @IsNotEmpty({
    message: "name wajib diisi",
  })
  name: string;

  @IsOptional()
  kode?: string;

  @IsOptional()
  description?: string;
}