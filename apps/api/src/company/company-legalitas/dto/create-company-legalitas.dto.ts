//============================================================================
// apps\api\src\company\company-legalitas\dto\create-company-legalitas.dto.ts
//============================================================================

import {
  IsString,
  IsOptional,
  IsDateString,
} from 'class-validator';

export class CreateCompanyLegalitasDto {

  @IsString()
  nama: string;

  @IsOptional()
  @IsString()
  nomor?: string;

  @IsOptional()
  @IsDateString()
  tanggal_terbit?: string;

  @IsOptional()
  @IsDateString()
  tanggal_berakhir?: string;

  @IsOptional()
  @IsString()
  instansi_penerbit?: string;

  @IsOptional()
  @IsString()
  nama_notaris?: string;

  @IsOptional()
  @IsString()
  kedudukan_notaris?: string;

  @IsOptional()
  @IsString()
  klasifikasi?: string;

  @IsOptional()
  @IsString()
  kualifikasi?: string;

  @IsOptional()
  @IsString()
  keterangan?: string;

  @IsOptional()
  @IsString()
  file_url?: string;
}
