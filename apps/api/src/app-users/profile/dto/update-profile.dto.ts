//=========================================================
// apps\api\src\app-users\profile\dto\update-profile.dto.ts
//=========================================================


import { IsOptional, IsString, IsDateString } from "class-validator";

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  full_name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  avatar_url?: string;

  @IsOptional()
  @IsString()
  provinsi_id?: string;

  @IsOptional()
  @IsString()
  kabupaten_id?: string;

  @IsOptional()
  @IsString()
  kecamatan_id?: string;

  @IsOptional()
  @IsString()
  desa_id?: string;

  @IsOptional()
  @IsString()
  tempat_lahir?: string;

  @IsOptional()
  @IsDateString()
  tanggal_lahir?: string;

  @IsOptional()
  @IsString()
  nik?: string;

  @IsOptional()
  @IsString()
  npwp?: string;
}
