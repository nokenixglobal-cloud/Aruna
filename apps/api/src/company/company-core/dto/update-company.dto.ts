//============================================================
// apps\api\src\company\company-core\dto\update-company.dto.ts
//============================================================

import { IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min } from "class-validator";

export class UpdateCompanyDto {
  @IsOptional()
  @IsString()
  company_name?: string;

  @IsOptional()
  @IsString()
  tagline?: string;

  @IsOptional()
  @IsString()
  company_type_kode?: string;

  @IsOptional()
  @IsString()
  company_email?: string;

  @IsOptional()
  @IsString()
  no_telp?: string;

  @IsOptional()
  @IsString()
  company_address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5)
  @Matches(/^\d{5}$/)
  postal_code?: string;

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
  facebook?: string;

  @IsOptional()
  @IsString()
  instagram?: string;

  @IsOptional()
  @IsString()
  tiktok?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-90)
  @Max(90)
  latitude?: number | null;

  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-180)
  @Max(180)
  longitude?: number | null;
}
