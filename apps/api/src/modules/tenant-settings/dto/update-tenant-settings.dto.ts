//=========================================================================
// D:\aruna\apps\api\src\modules\tenant-settings\dto\update-tenant-settings.dto.ts
//=========================================================================

import {
  IsOptional,
  IsString,
  IsBoolean,
} from 'class-validator';
import { IsUUID } from 'class-validator';

export class UpdateTenantSettingsDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsUUID()
  sector_uuid?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  logo_url?: string | null;

  @IsOptional()
  @IsString()
  banner_url?: string | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
