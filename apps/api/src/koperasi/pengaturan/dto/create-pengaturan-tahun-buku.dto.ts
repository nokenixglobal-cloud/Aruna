//===========================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\create-pengaturan-tahun-buku.dto.ts
//===========================================================================

import { IsBoolean, IsIn, IsString } from 'class-validator';

export class CreatePengaturanTahunBukuDto {
  @IsString()
  tanggal_mulai: string;

  @IsString()
  tanggal_tutup: string;

  @IsIn(['AKTIF', 'TUTUP'])
  status_tahun_buku: 'AKTIF' | 'TUTUP';

  @IsBoolean()
  kunci_transaksi: boolean;

  @IsBoolean()
  shu_terikat_tahun_buku: boolean;

  @IsBoolean()
  reset_saldo_shu_otomatis: boolean;
}
