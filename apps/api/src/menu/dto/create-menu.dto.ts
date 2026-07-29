//==================================================
// D:\aruna\apps\api\src\menu\dto\create-menu.dto.ts
//==================================================

import { IsOptional, IsString, IsBoolean, IsInt } from 'class-validator';

export class CreateMenuDto {
  @IsOptional()
  parent_id?: string;

  @IsString()
  label: string;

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
  level?: number;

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