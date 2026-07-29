//===================================================================
// D:\aruna\apps\api\src\koperasi\simpanan\dto\create-simpanan.dto.ts
//===================================================================

import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
  IsDateString,
  IsString,
} from "class-validator";
import { Transform } from "class-transformer";

export enum JenisSimpananEnum {
  POKOK = "pokok",
  WAJIB = "wajib",
  SUKARELA = "sukarela",
  BERJANGKA = "berjangka",
}

export class CreateSimpananDto {
  @IsUUID()
  anggota_id: string;

  @IsEnum(JenisSimpananEnum)
  jenis_simpanan: JenisSimpananEnum;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  @Min(0)
  debit: number;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  @Min(0)
  kredit?: number;

  // optional tambahan agar fleksibel (tidak mengubah logika service)
  @IsOptional()
  @IsDateString()
  tanggal?: string;

  @IsString()
  periode_bulan: string; // format: YYYY-MM

  @IsOptional()
  @IsString()
  reference_type?: string;

  @IsOptional()
  @IsUUID()
  reference_id?: string;
  
  @IsUUID()
  cash_account_id: string;  
}