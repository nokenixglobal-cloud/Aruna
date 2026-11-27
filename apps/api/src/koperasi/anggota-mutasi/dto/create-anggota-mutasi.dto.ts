//======================================================================
// apps\api\src\koperasi\anggota-mutasi\dto\create-anggota-mutasi.dto.ts
//======================================================================

import {
  IsUUID,
  IsEnum,
  IsDateString,
  IsOptional,
  IsString,
  Length,
} from "class-validator";

export enum JenisMutasiDto {
  MASUK = "masuk",
  KELUAR = "keluar",
  PERUBAHAN_STATUS = "perubahan_status",
}

export enum StatusAnggotaDto {
  AKTIF = "aktif",
  PASIF = "pasif",
  KELUAR = "keluar",
}

export class CreateAnggotaMutasiDto {
  @IsUUID()
  anggota_id: string;

  @IsEnum(JenisMutasiDto)
  jenis_mutasi: JenisMutasiDto;

  @IsOptional()
  @IsEnum(StatusAnggotaDto)
  status_sebelum?: StatusAnggotaDto | null;

  @IsEnum(StatusAnggotaDto)
  status_sesudah: StatusAnggotaDto;

  @IsDateString()
  tanggal_efektif: string;

  @IsOptional()
  @IsString()
  @Length(3, 1000)
  keterangan?: string | null;

  @IsOptional()
  @IsString()
  @Length(3, 100)
  alasan?: string | null;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  sumber_mutasi?: string;
  
}
