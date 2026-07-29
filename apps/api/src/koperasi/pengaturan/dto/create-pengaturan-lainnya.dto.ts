//================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\create-pengaturan-lainnya.dto.ts
//================================================================================

import { IsBoolean, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePengaturanLainnyaDto {
  @IsBoolean()
  auto_masuk_simpanan: boolean;

  @IsBoolean()
  boleh_tarik_tunai: boolean;

  @IsNumber()
  minimal_pencairan: number;

  @IsBoolean()
  anggota_menunggak_dapat_shu: boolean;

  @IsBoolean()
  auto_potong_tunggakan: boolean;

  @IsBoolean()
  anggota_nonaktif_ikut: boolean;

  @IsInt()
  pembulatan_desimal: number;

  @IsString()
  sisa_pembulatan_ke: string;

  @IsBoolean()
  auto_lock_setelah_distribusi: boolean;

  @IsBoolean()
  butuh_approval_unlock: boolean;
}
