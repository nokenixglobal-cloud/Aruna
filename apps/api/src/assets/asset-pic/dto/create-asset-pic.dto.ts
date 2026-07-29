//===================================================================
// D:\aruna\apps\api\src\assets\asset-pic\dto\create-asset-pic.dto.ts
//===================================================================

import {
  IsUUID,
  IsString,
  IsOptional,
  IsDateString,
  IsArray,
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

  /* dokumentasi */

  @IsOptional()
  @IsArray()
  foto?: string[];

  @IsOptional()
  @IsArray()
  dokumen?: string[];
}