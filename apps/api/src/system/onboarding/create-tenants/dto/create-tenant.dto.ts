//===============================================================
// apps\api\src\system\create-tenants\dto\create-tenant.dto.ts
//===============================================================

import {
  IsString,
  IsOptional,
  IsNotEmpty,
  MaxLength,
  IsUUID,
} from "class-validator";

export class CreateTenantDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  slug: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsOptional()
  @IsString()
  provinsi_id?: string;

  @IsOptional()
  @IsString()
  kabupaten_id?: string;

  @IsUUID()
  @IsNotEmpty()
  bidang_usaha_id: string;

  @IsString()
  @IsNotEmpty()
  ktp_photo_url: string;

  @IsString()
  @IsNotEmpty()
  selfie_photo_url: string;
}
