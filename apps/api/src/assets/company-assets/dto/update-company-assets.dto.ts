import {
  IsArray,
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class UpdateCompanyAssetsDto {
  @IsOptional() @IsString() nama_aset?: string;
  @IsOptional() @IsIn(["milik", "sewa"]) tipe_aset?: string;
  @IsOptional() @IsUUID() kategori_id?: string;
  @IsOptional() @IsUUID() kondisi_id?: string | null;
  @IsOptional() @IsUUID() status_id?: string | null;
  @IsOptional() @IsNumber() jumlah?: number;
  @IsOptional() @IsString() satuan?: string | null;
  @IsOptional() @IsUUID() pic_manpower_id?: string | null;
  @IsOptional() @IsDateString() tanggal_perolehan?: string | null;
  @IsOptional() @IsDateString() tanggal_mulai_sewa?: string | null;
  @IsOptional() @IsDateString() tanggal_akhir_sewa?: string | null;
  @IsOptional() @IsNumber() nilai_perolehan?: number;
  @IsOptional() @IsNumber() masa_manfaat?: number | null;
  @IsOptional() @IsNumber() nilai_residu?: number;
  @IsOptional() @IsString() metode_depresiasi?: string;
  @IsOptional() @IsUUID() location_id?: string | null;
  @IsOptional() @IsString() keterangan?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) foto?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) dokumen?: string[];

  // Field ini hanya untuk pencatatan mutasi; bukan kolom company_assets.
  @IsOptional() @IsDateString() tanggal_update?: string;
  @IsOptional() @IsString() keterangan_mutasi?: string | null;
}
