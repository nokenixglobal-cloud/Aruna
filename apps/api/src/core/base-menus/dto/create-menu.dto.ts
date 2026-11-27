//==================================================
// apps\api\src\core\base-menus\dto\create-menu.dto.ts
//==================================================

import {
  IsOptional,
  IsString,
  IsBoolean,
  IsInt,
} from 'class-validator';

export class CreateMenuDto {

  @IsOptional()
  @IsString()
  parent_id?: string | null;

  @IsString()
  label: string;

  @IsOptional()
  @IsString()
  description?: string | null;
    
  @IsString()
  key: string;

  @IsString()
  permission_key: string;

  @IsOptional()
  @IsString()
  route?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsInt()
  level?: number | null;

  @IsOptional()
  @IsString()
  module?: string;

  @IsOptional()
  @IsBoolean()
  is_base_menu?: boolean;

  @IsOptional()
  @IsBoolean()
  is_visible?: boolean;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsInt()
  order_number?: number;

}