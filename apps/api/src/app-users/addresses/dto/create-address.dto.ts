//===========================================================
// apps\api\src\app-users\addresses\dto\create-address.dto.ts
//===========================================================

import { IsString, IsOptional, IsBoolean, IsNumber } from "class-validator";

export class CreateAddressDto {
  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsString()
  recipient_name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  address_line: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  province?: string;

  @IsOptional()
  @IsString()
  postal_code?: string;

  @IsOptional()
  @IsString()
  rt_rw?: string;

  @IsOptional()
  @IsString()
  village?: string;

  @IsOptional()
  @IsString()
  district?: string;

  @IsOptional()
  @IsString()
  delivery_notes?: string;

  @IsOptional()
  @IsString()
  provinsi_id?: string;

  @IsOptional()
  @IsString()
  kabupaten_id?: string;

  @IsOptional()
  @IsString()
  kecamatan_id?: string;

  @IsOptional()
  @IsString()
  desa_id?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsBoolean()
  is_primary?: boolean;
}
