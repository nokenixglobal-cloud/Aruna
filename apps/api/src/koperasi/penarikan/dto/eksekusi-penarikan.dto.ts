//=======================================================================
// D:\aruna\apps\api\src\koperasi\penarikan\dto\eksekusi-penarikan.dto.ts
//=======================================================================

import { IsString, IsOptional } from 'class-validator';

export class EksekusiPenarikanDto {
  @IsString()
  anggota_id: string;

  @IsOptional()
  @IsString()
  keterangan?: string;
}