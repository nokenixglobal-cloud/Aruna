//=====================================================================
// D:\aruna\apps\api\src\company\company-core\dto\update-company.dto.ts
//=====================================================================

import { IsOptional, IsString, IsUUID } from "class-validator";
import { Transform } from "class-transformer";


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
}
