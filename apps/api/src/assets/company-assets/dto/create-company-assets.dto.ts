//======================================================================
// D:\aruna\apps\api\src\assets\company-assets\dto\create-company-assets.dto.ts
//======================================================================

import {
  IsUUID,
  IsOptional,
  IsIn,
  IsString,
  IsNumber,
  IsArray,
  IsDateString,
} from "class-validator";

export class CreateCompanyAssetsDto {

  /* =========================================================
     DATA DASAR
  ========================================================= */

  @IsString()
  nama_aset: string;

  @IsOptional()
  @IsIn(["milik", "sewa"])
  tipe_aset?: string;

  @IsUUID()
  kategori_id: string;

  /* =========================================================
     STATUS ASET
  ========================================================= */

  @IsOptional()
  @IsUUID()
  kondisi_id?: string;

  @IsOptional()
  @IsUUID()
  status_id?: string;

  /* =========================================================
     JUMLAH & SATUAN
  ========================================================= */

  @IsOptional()
  @IsNumber()
  jumlah?: number;

  @IsOptional()
  @IsString()
  satuan?: string;

  /* =========================================================
     PIC MANPOWER
  ========================================================= */

  @IsOptional()
  @IsUUID()
  pic_manpower_id?: string;

  /* =========================================================
     TANGGAL
  ========================================================= */

  @IsOptional()
  @IsDateString()
  tanggal_perolehan?: string;

  @IsOptional()
  @IsDateString()
  tanggal_mulai_sewa?: string;

  @IsOptional()
  @IsDateString()
  tanggal_akhir_sewa?: string;

  /* =========================================================
     NILAI ASET
  ========================================================= */

  @IsOptional()
  @IsNumber()
  nilai_perolehan?: number;

  @IsOptional()
  @IsNumber()
  masa_manfaat?: number;

  @IsOptional()
  @IsNumber()
  nilai_residu?: number;

  @IsOptional()
  @IsString()
  metode_depresiasi?: string;

  /* =========================================================
     PENEMPATAN
  ========================================================= */

	@IsOptional()
	@IsUUID()
	location_id?: string;

   /* =========================================================
      KETERANGAN
   ========================================================= */

   @IsOptional()
   @IsString()
   keterangan?: string; 

  /* =========================================================
     FILE
  ========================================================= */

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  foto?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dokumen?: string[];

}