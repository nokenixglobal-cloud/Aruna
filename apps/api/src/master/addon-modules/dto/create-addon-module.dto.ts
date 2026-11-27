//======================================================
// apps/api/src/master/addon-modules/dto/create-addon-module.dto.ts
//======================================================

import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

export class CreateAddonModuleDto {

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  kode!: string;


  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nama!: string;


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