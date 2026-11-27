//======================================================================
//
// apps/api/src/company/accounting/cash-accounts/dto/update-cash-account.dto.ts
//
//======================================================================

import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from "class-validator";

export class UpdateCashAccountDto {
  // ================= DATA =================

  @IsOptional()
  @IsString()
  @MaxLength(50)
  account_type?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  bank_name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  account_number?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  account_name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  account_code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  account_holder_name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  bank_logo?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  // ================= UNIT USAHA =================

  @IsOptional()
  @IsArray()
  @IsUUID("4", {
    each: true,
  })
  unit_uuids?: string[];
}

