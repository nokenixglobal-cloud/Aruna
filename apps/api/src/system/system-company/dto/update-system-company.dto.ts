// ============================================================
// apps/api/src/system/company/dto/update-system-company.dto.ts
// ============================================================

import {
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

export class UpdateSystemCompanyDto {
  @IsString()
  @MaxLength(50)
  code: string;

  @IsString()
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  logo_url?: string | null;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  tagline?: string | null;

  @IsOptional()
  @IsString()
  alamat?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  telepon?: string | null;

  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  email?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  instagram?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  facebook?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  tiktok?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  youtube?: string | null;

  @IsOptional()
  @IsString()
  provinsi_id?: string | null;

  @IsOptional()
  @IsString()
  kabupaten_id?: string | null;

  @IsOptional()
  @IsString()
  kecamatan_id?: string | null;

  @IsOptional()
  @IsString()
  desa_id?: string | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}