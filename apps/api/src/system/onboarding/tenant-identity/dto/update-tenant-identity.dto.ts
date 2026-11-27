import { IsEmail, IsNumber, IsOptional, IsString, IsUUID, MaxLength, Max, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateTenantIdentityDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() tagline?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() logo_url?: string;
  @IsOptional() @IsString() jam_buka?: string;
  @IsOptional() @IsString() jam_tutup?: string;
  @IsOptional() @IsString() telepon?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() facebook?: string;
  @IsOptional() @IsString() instagram?: string;
  @IsOptional() @IsString() tiktok?: string;
  @IsOptional() @IsString() alamat_detail?: string;
  @IsOptional() @IsString() provinsi_id?: string;
  @IsOptional() @IsString() kabupaten_id?: string;
  @IsOptional() @IsString() kecamatan_id?: string;
  @IsOptional() @IsString() desa_id?: string;
  @IsOptional() @IsString() @MaxLength(10) shipping_postal_code?: string | null;

  @IsOptional()
  @Transform(({ value }) => value === null || value === '' ? null : Number(value))
  @IsNumber() @Min(-90) @Max(90)
  shipping_latitude?: number | null;

  @IsOptional()
  @Transform(({ value }) => value === null || value === '' ? null : Number(value))
  @IsNumber() @Min(-180) @Max(180)
  shipping_longitude?: number | null;

  @IsOptional() @IsUUID() sector_uuid?: string;
  @IsOptional() @IsUUID() bidang_usaha_id?: string;
}


