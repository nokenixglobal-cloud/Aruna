import {
  IsArray,
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

// An active handover may have its location, date, note, or evidence corrected.
// Asset and manpower changes must go through a new handover to preserve history.
export class UpdateAssetPicDto {
  @IsOptional()
  @IsDateString()
  tanggal_mulai?: string;

  @IsOptional()
  @IsUUID()
  location_id?: string;

  @IsOptional()
  @IsString()
  keterangan?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  foto?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dokumen?: string[];
}
