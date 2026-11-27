//===========================================================================
// apps\api\src\sales\customer-types\dto\create-customer-type.dto.ts
//===========================================================================

import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsUUID,
} from "class-validator";

export class CreateCustomerTypeDto {
  /* ================= OWNERSHIP ================= */

  // Salah satu wajib diisi:
  // - company_id untuk Company
  // - tenant_id untuk Tenant

  @IsOptional()
  @IsUUID()
  company_id?: string | null;

  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  /* ================= UNIT ================= */

  // Hanya boleh digunakan jika company_id terisi
  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  /* ================= BASIC ================= */

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  description?: string;

  /* ================= BUSINESS ================= */

  @IsOptional()
  @IsNumber()
  default_discount?: number;

  @IsOptional()
  @IsNumber()
  credit_limit?: number;

  @IsOptional()
  @IsNumber()
  payment_term?: number;

  /* ================= STATUS ================= */

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}