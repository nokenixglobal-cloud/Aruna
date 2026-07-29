//======================================================================
// D:\aruna\apps\api\src\company-hrd\manpower\dto\create.manpower.dto.ts
//======================================================================

import {
  IsOptional,
  IsString,
  IsUUID,
  IsInt,
  IsEmail,
  IsDateString,
  Min,
} from 'class-validator';

export class CreateManpowerDto {

  /* ================= IDENTITAS ================= */
  @IsString()
  nama: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  no_hp?: string;

  @IsOptional()
  @IsString()
  alamat?: string;

  /* ================= DATA PRIBADI ================= */
  @IsOptional()
  @IsString()
  nik?: string;

  @IsOptional()
  @IsString()
  npwp?: string;

  @IsOptional()
  @IsString()
  tempat_lahir?: string;

  @IsOptional()
  @IsDateString()
  tanggal_lahir?: string;

  /* ================= KUALIFIKASI ================= */
  @IsOptional()
  @IsString()
  pendidikan?: string;

  @IsOptional()
  @IsString()
  keahlian?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  pengalaman_tahun?: number;

  /* ================= SERTIFIKASI ================= */
  @IsOptional()
  @IsString()
  sertifikasi?: string;

  @IsOptional()
  @IsString()
  nomor_sertifikat?: string;

  /* ================= PENEMPATAN ================= */

  @IsOptional()
  @IsUUID()
  jabatan_id?: string;

  // 🔥 FE kirim ini
  @IsOptional()
  @IsString() // boleh "COMPANY" atau uuid
  unit_id?: string;

  @IsOptional()
  @IsString()
  alasan_penempatan?: string;
}