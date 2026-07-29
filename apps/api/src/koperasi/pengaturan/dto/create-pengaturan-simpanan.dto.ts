//================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\create-pengaturan-simpanan.dto.ts
//================================================================================

import {
  IsNumber,
  IsBoolean,
} from 'class-validator';

export class CreatePengaturanSimpananDto {

  @IsNumber()
  tahun_buku: number;

  @IsNumber()
  simpanan_pokok: number;

  @IsNumber()
  simpanan_wajib: number;

  @IsBoolean()
  sukarela_aktif: boolean;

  @IsBoolean()
  berjangka_aktif: boolean;

  @IsNumber()
  saldo_mengendap: number;

  @IsBoolean()
  tarik_sukarela: boolean;

  @IsNumber()
  bunga_sukarela: number;

  @IsNumber()
  jasa_modal_pokok: number;

  @IsNumber()
  periode_bunga: number;

  @IsNumber()
  denda_telat: number;

  @IsBoolean()
  auto_potong_shu: boolean;
}
