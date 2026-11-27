//=====================================================================
// apps/api/src/system/sponsors/dto/create-system-sponsor.dto.ts
//=====================================================================

import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from "class-validator";

export class CreateSystemSponsorDto {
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

  // Null atau tidak diisi = sponsor nasional.
  // Hak akses tetap divalidasi oleh service.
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
