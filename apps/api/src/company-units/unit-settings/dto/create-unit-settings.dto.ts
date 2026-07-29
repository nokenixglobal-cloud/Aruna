//==================================================================================
// D:\aruna\apps\api\src\company-units\unit-settings\dto\create-unit-settings.dto.ts
//==================================================================================

import {
  IsOptional,
  IsString,
  IsBoolean,
  IsObject,
  MaxLength,
  IsUUID,
} from 'class-validator';

export class CreateUnitSettingsDto {
  @IsUUID()
  unit_uuid: string;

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
}