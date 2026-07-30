//=================================================================
// apps\api\src\system\system-security\menus\dto\create-menu.dto.ts
//=================================================================

import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
} from "class-validator";

export class CreateMenuDto {
  @IsString()
  @IsNotEmpty()
  label: string;

  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  permission_key: string;

  @IsString()
  @IsNotEmpty()
  route: string;

  @IsString()
  @IsNotEmpty()
  module: string;

  @IsOptional()
  @IsString()
  parent_id?: string;

  @IsNumber()
  level: number;

  @IsString()
  group_name: string;

  @IsBoolean()
  is_base_menu: boolean;

  @IsBoolean()
  is_visible: boolean;

  @IsOptional()
  @IsNumber()
  order_number?: number;
  
  @IsOptional()
  @IsString()
  company_type_kode?: string;
}