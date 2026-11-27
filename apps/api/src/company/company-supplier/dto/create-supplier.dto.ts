//=================================================================
// apps\api\src\company\company-supplier\dto\create-supplier.dto.ts
//=================================================================

import {
  IsString,
  IsOptional,
  IsBoolean,
  IsArray,
  IsUUID,
} from "class-validator";

export class CreateSupplierDto {

  // ============================================================
  // OWNERSHIP
  // ============================================================

  @IsOptional()
  @IsUUID()
  company_id?: string;

  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  // ============================================================
  // BASIC INFORMATION
  // ============================================================

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  legal_name?: string;

  @IsOptional()
  @IsString()
  npwp?: string;

  @IsOptional()
  @IsString()
  nib?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;

  // ============================================================
  // PIC
  // ============================================================

  @IsOptional()
  @IsString()
  pic_name?: string;

  @IsOptional()
  @IsString()
  pic_phone?: string;

  // ============================================================
  // BANK
  // ============================================================

  @IsOptional()
  @IsString()
  bank_name?: string;

  @IsOptional()
  @IsString()
  bank_account?: string;

  @IsOptional()
  @IsString()
  bank_account_name?: string;

  // ============================================================
  // DOCUMENTS
  // ============================================================

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  document_urls?: string[];

  // ============================================================
  // STATUS
  // ============================================================

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  // ============================================================
  // NOTES
  // ============================================================

  @IsOptional()
  @IsString()
  notes?: string;
}

