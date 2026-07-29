//===============================================================================
// D:\aruna\apps\api\src\tenant\tenant-identity\dto\update-tenant-identity.dto.ts
//===============================================================================

import {
  IsOptional,
  IsString,
  IsEmail,
  IsUUID,
} from 'class-validator';

export class UpdateTenantIdentityDto {
  // ================= IDENTITAS USAHA =================
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  tagline?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  logo_url?: string;

  // ================= JAM OPERASIONAL =================
  @IsOptional()
  @IsString()
  jam_buka?: string;   // format "HH:mm"

  @IsOptional()
  @IsString()
  jam_tutup?: string;

  // ================= KONTAK =================
  @IsOptional()
  @IsString()
  telepon?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  // ================= SOSIAL =================
  @IsOptional()
  @IsString()
  facebook?: string;

  @IsOptional()
  @IsString()
  instagram?: string;

  @IsOptional()
  @IsString()
  tiktok?: string;

  // ================= ALAMAT =================
  @IsOptional()
  @IsString()
  alamat_detail?: string;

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

  // ================= BIDANG USAHA =================
  @IsOptional()
  @IsUUID()
  sector_uuid?: string;
}
