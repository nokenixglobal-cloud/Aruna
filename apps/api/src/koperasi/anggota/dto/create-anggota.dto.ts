//========================================================== 
// D:\aruna\apps\api\src\koperasi\anggota\dto\create-anggota.dto.ts
//==========================================================

import {
  IsString,
  IsOptional,
  IsBoolean,
  IsArray,
  IsEnum,
  Matches,
} from "class-validator";
import { Transform } from "class-transformer";

/* ================= ENUM ================= */

export enum JenisKeanggotaanEnum {
  BIASA = "biasa",
  LUAR_BIASA = "luar_biasa",
  KEHORMATAN = "kehormatan",
}

export enum StatusAnggotaEnum {
  AKTIF = "aktif",
  NONAKTIF = "nonaktif",
  KELUAR = "keluar",
  MENINGGAL = "meninggal",
}

/* ================= DTO ================= */

export class CreateAnggotaDto {
  @Transform(({ value }) => value?.trim())
  @IsOptional()
  @IsString()
  nomor_anggota?: string;

  @Transform(({ value }) => value?.trim())
  @IsString()
  nama: string;

  @IsOptional() @IsString() nik?: string;
  @IsOptional() @IsString() tempat_lahir?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: "Format tanggal_lahir YYYY-MM-DD",
  })
  tanggal_lahir?: string;

  @IsOptional() @IsString() jenis_kelamin?: string;
  @IsOptional() @IsString() no_hp?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() alamat?: string;

  @IsOptional() @IsString() provinsi_id?: string;
  @IsOptional() @IsString() kabupaten_id?: string;
  @IsOptional() @IsString() kecamatan_id?: string;
  @IsOptional() @IsString() desa_id?: string;

  /* 🔥 KUNCI BIAR GAK NEMBUS DB SALAH */
  @Transform(({ value }) =>
    value?.toLowerCase().trim().replace(/\s+/g, "_")
  )
  @IsEnum(JenisKeanggotaanEnum, {
    message: "jenis_keanggotaan hanya: biasa, luar_biasa, kehormatan",
  })
  jenis_keanggotaan: JenisKeanggotaanEnum;

  @IsOptional()
  @Transform(({ value }) => value?.toLowerCase().trim())
  @IsEnum(StatusAnggotaEnum, {
    message: "status hanya: aktif, nonaktif, keluar, meninggal",
  })
  status?: StatusAnggotaEnum;

  @IsOptional()
  @IsBoolean()
  hak_shu?: boolean;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: "Format tanggal_gabung YYYY-MM-DD",
  })
  tanggal_gabung?: string;


  @IsOptional() @IsString() catatan_admin?: string;

  @IsOptional()
  @Transform(({ value }) => (value?.startsWith("blob:") ? undefined : value))
  @IsString()
  foto?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) =>
    value?.filter((v: string) => !v.startsWith("blob:"))
  )
  dokumen_formulir?: string[];
}
