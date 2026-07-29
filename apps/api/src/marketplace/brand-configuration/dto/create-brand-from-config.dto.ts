//=============================================================================================
// D:\aruna\apps\api\src\marketplace\brand-configuration\dto\create-brand-from-config.dto.ts
//=============================================================================================

import {
  IsOptional,
  IsString,
  MaxLength,
  IsUUID,
} from "class-validator";

export class CreateBrandFromConfigDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  // 🔥 scope WAJIB
  @IsOptional()
  @IsUUID("4")
  tenant_id?: string;

  @IsOptional()
  @IsUUID("4")
  unit_uuid?: string;
}