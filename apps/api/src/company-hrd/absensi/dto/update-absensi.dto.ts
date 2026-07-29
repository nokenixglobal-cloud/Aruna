//====================================================================
// D:\aruna\apps\api\src\company-hrd\absensi\dto\update-absensi.dto.ts
//====================================================================

import { IsOptional, IsString } from 'class-validator';

export class UpdateAbsensiDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  keterangan?: string;
}