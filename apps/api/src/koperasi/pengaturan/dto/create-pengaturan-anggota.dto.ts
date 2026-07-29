//===============================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\create-pengaturan-anggota.dto.ts
//===============================================================================

import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';

export class CreatePengaturanAnggotaDto {
  @IsBoolean()
  auto_approve_anggota: boolean;

  @IsBoolean()
  wajib_verifikasi_identitas: boolean;

  @IsBoolean()
  wajib_upload_dokumen: boolean;

  @IsBoolean()
  auto_generate_nomor: boolean;

  @IsBoolean()
  gunakan_tahun: boolean;

  @IsBoolean()
  pakai_bulan: boolean;

  @IsOptional()
  @IsString()
  prefix_nomor?: string;

  @IsOptional()
  @IsString()
  kode_koperasi?: string;

  @IsOptional()
  @IsString()
  separator?: string;

  @IsInt()
  panjang_urutan: number;

  @IsInt()
  nomor_terakhir: number;

  @IsOptional()
  @IsInt()
  masa_aktif_bulan?: number;

  @IsBoolean()
  auto_nonaktif_jika_nunggak: boolean;

  @IsOptional()
  @IsInt()
  batas_tunggakan_bulan?: number;

  @IsBoolean()
  izinkan_reaktivasi: boolean;
}
