//==================================================================================
// D:\aruna\apps\api\src\company-units\unit-identity\dto\update-unit-identity.dto.ts
//==================================================================================

import { IsOptional, IsString } from "class-validator";

export class UpdateUnitIdentityDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() tagline?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() logo_url?: string;

  @IsOptional() @IsString() jam_buka?: string;
  @IsOptional() @IsString() jam_tutup?: string;

  @IsOptional() @IsString() alamat_detail?: string;

  @IsOptional() @IsString() provinsi_id?: string;
  @IsOptional() @IsString() kabupaten_id?: string;
  @IsOptional() @IsString() kecamatan_id?: string;
  @IsOptional() @IsString() desa_id?: string;

  @IsOptional() @IsString() telepon?: string;
  @IsOptional() @IsString() email?: string;

  @IsOptional() @IsString() facebook?: string;
  @IsOptional() @IsString() instagram?: string;
  @IsOptional() @IsString() tiktok?: string;
}
