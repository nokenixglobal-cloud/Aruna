//======================================================
// apps/api/src/master/addon-modules/dto/update-addon-module.dto.ts
//======================================================

import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

export class UpdateAddonModuleDto {

  @IsOptional()
  @IsString()
  @MaxLength(50)
  kode?: string;


  @IsOptional()
  @IsString()
  @MaxLength(150)
  nama?: string;


  @IsOptional()
  @IsString()
  description?: string;


  @IsOptional()
  @IsString()
  @MaxLength(100)
  icon?: string;


  @IsOptional()
  @IsString()
  @MaxLength(100)
  module_key?: string;


  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}