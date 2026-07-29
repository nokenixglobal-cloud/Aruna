//===========================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\create-pengaturan-shu.dto.ts
//===========================================================================

import {
  IsNumber,
  IsString,
} from 'class-validator';

export class CreatePengaturanShuDto {

  @IsNumber()
  tahun_buku: number;

  @IsNumber()
  persen_cadangan: number;

  @IsNumber()
  persen_jasa_anggota: number;

  @IsNumber()
  persen_pengurus: number;

  @IsNumber()
  persen_dana_sosial: number;

  @IsNumber()
  bobot_simpanan: number;

  @IsNumber()
  bobot_partisipasi: number;

  @IsString()
  status: string;

  @IsString()
  status_anggota: string;

  @IsNumber()
  minimal_bulan_keanggotaan: number;
}
