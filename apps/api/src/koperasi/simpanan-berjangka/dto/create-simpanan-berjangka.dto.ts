//========================================================================================
// D:\aruna\apps\api\src\koperasi\simpanan-berjangka\dto\create-simpanan-berjangka.dto.ts
//========================================================================================

import {
  IsUUID,
  IsNumber,
  IsInt,
  IsDateString,
  IsOptional,
  IsString,
} from "class-validator";

export class CreateSimpananBerjangkaDto {
  @IsUUID()
  anggota_id: string;

  @IsOptional()
  @IsString()
  nomor_kontrak?: string;

  @IsNumber()
  nominal: number;

  @IsInt()
  tenor_bulan: number;

  @IsDateString()
  tanggal_mulai: string;

  @IsDateString()
  tanggal_jatuh_tempo: string;

  @IsOptional()
  @IsUUID()
  akun_kas_id?: string;
}
