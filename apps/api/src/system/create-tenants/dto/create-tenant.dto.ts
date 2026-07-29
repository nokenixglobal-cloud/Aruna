//===============================================================
// D:\aruna\apps\api\src\modules\tenants\dto\create-tenant.dto.ts
//===============================================================

import {
  IsString,
  IsOptional,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class CreateTenantDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  slug: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  // kode bidang usaha (lookup ke operations.bidang_usaha.kode)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  bidang_usaha_kode: string;
}
