 //====================================================================================
 // apps/api/src/company/accounting/accounting-setting/dto/create-payment-method.dto.ts
 //====================================================================================

import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreatePaymentMethodDto {
  // =====================================================
  // DATA
  // =====================================================

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;
  
  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  description?: string;

  // =====================================================
  // STATUS
  // =====================================================

  @IsOptional()
  @IsBoolean()
  is_public?: boolean;

  // =====================================================
  // UNIT SCOPE
  // Hanya digunakan untuk COMPANY / UNIT
  // =====================================================

  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  unit_uuids?: string[];
}