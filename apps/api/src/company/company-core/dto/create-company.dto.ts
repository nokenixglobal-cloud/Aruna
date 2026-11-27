//============================================================
// apps\api\src\company\company-core\dto\create-company.dto.ts
//============================================================

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  MaxLength,
  IsEmail,
  Matches,
} from "class-validator";

export class CreateCompanyDto {
  // ================= IDENTITAS =================
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  company_name: string;

  @IsString()
  @IsOptional()
  @MaxLength(150)
  tagline?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  company_type_kode?: string; // default PT dari DB

  // ================= KONTAK =================
  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  company_email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  no_telp?: string;

  @IsOptional()
  @IsString()
  company_address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5)
  @Matches(/^\d{5}$/)
  postal_code?: string;

  // ================= WILAYAH =================
  @IsOptional()
  @IsUUID()
  provinsi_id?: string;

  @IsOptional()
  @IsUUID()
  kabupaten_id?: string;

  @IsOptional()
  @IsUUID()
  kecamatan_id?: string;

  @IsOptional()
  @IsUUID()
  desa_id?: string;

  // ================= SOSIAL =================
  @IsOptional()
  @IsString()
  @MaxLength(150)
  facebook?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  instagram?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  tiktok?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  website?: string;

  // ================= RELASI =================
  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  @IsOptional()
  @IsUUID()
  owner_user_id?: string;
}
