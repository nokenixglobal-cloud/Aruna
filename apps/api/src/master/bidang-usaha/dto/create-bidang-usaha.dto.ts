//=====================================================================
// apps/api/src/master/bidang-usaha/dto/create-bidang-usaha.dto.ts
//=====================================================================

import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

export class CreateBidangUsahaDto {

  @IsString()
  @MaxLength(50)
  kode: string;

  @IsString()
  @MaxLength(150)
  nama: string;

  @IsOptional()
  @IsString()
  keterangan?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  icon?: string;

  @IsOptional()
  @IsInt()
  sort_order?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

}