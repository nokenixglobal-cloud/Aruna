//======================================================================
// D:\aruna\apps\api\src\company-hrd\struktur\dto\create-struktur.dto.ts
//======================================================================

import { IsUUID, IsOptional, IsString, IsInt } from "class-validator";

export class CreateStrukturDto {
  @IsUUID()
  jabatan_id: string;

  @IsOptional()
  @IsUUID()
  unit_usaha_id?: string;

  @IsOptional()
  @IsUUID()
  parent_id?: string;

  @IsOptional()
  @IsString()
  kode_posisi?: string;

  @IsOptional()
  @IsInt()
  level_posisi?: number;
}