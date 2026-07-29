//==================================================================================
// D:\aruna\apps\api\src\company-units\unit-settings\dto\update-unit-settings.dto.ts
//==================================================================================

import {
  IsOptional,
  IsString,
  IsBoolean,
  IsObject,
  MaxLength,
  IsNumber,
  Min,
} from 'class-validator';

export class UpdateUnitSettingsDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  display_name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  logo?: string;

  @IsOptional()
  @IsString()
  banner?: string;

  @IsOptional()
  @IsBoolean()
  is_published?: boolean;

  @IsOptional()
  @IsObject()
  settings?: Record<string, any>;

  // =====================================================
  // 🔥 POS PRICING (OPTIONAL EMBED)
  // =====================================================

  @IsOptional()
  @IsBoolean()
  is_tax_enabled?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  tax_rate?: number;

  @IsOptional()
  @IsBoolean()
  is_service_enabled?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  service_rate?: number;

  @IsOptional()
  @IsBoolean()
  is_discount_enabled?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  default_discount?: number;
}