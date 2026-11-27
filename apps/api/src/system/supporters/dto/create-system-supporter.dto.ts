//=====================================================================
// apps/api/src/system/supporters/dto/create-system-supporter.dto.ts
//=====================================================================

import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from "class-validator";

export class CreateSystemSupporterDto {
  @IsString()
  @MaxLength(100)
  code: string;

  @IsString()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsString()
  logo_url?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  website?: string | null;

  // NULL = organisasi nasional, misalnya KADIN Indonesia.
  // Diisi ID provinsi untuk KADIN tingkat provinsi.
  @IsOptional()
  @IsString()
  @MaxLength(10)
  provinsi_id?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  sort_order?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}