//==================================================================================
// D:\aruna\apps\api\src\tenant\tenant-identity\entities\update-tenant-identity.dto.ts
//==================================================================================

import { IsOptional, IsString } from 'class-validator';

export class UpdateTenantIdentityDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() tagline?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() logo_url?: string;

  @IsOptional() jam_buka?: string;
  @IsOptional() jam_tutup?: string;

  @IsOptional() @IsString() telepon?: string;
  @IsOptional() @IsString() email?: string;

  @IsOptional() @IsString() facebook?: string;
  @IsOptional() @IsString() instagram?: string;
  @IsOptional() @IsString() tiktok?: string;

  @IsOptional() @IsString() alamat_detail?: string;
  @IsOptional() @IsString() provinsi_id?: string;
  @IsOptional() @IsString() kabupaten_id?: string;
  @IsOptional() @IsString() kecamatan_id?: string;
  @IsOptional() @IsString() desa_id?: string;
}
