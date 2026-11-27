import {
  IsArray,
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateAssetPicDto {
  @IsUUID()
  asset_id: string;

  @IsUUID()
  manpower_id: string;

  @IsOptional()
  @IsUUID()
  location_id?: string;

  @IsDateString()
  tanggal_penyerahan: string;

  @IsOptional()
  @IsString()
  keterangan?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  foto?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dokumen?: string[];
}
