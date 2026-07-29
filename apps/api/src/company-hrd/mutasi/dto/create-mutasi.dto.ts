//==================================================================
// D:\aruna\apps\api\src\company-hrd\mutasi\dto\create-mutasi.dto.ts
//==================================================================

import { IsUUID, IsOptional, IsString } from 'class-validator';

export class CreateMutasiDto {
  @IsUUID()
  manpower_id: string;

  @IsUUID()
  jabatan_id: string;

  @IsOptional()
  @IsUUID()
  unit_usaha_id?: string;

  @IsOptional()
  @IsString()
  alasan?: string;
}