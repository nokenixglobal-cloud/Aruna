//==================================================
// apps\api\src\system\settings\templates\dto\create-template.dto.ts
//==================================================

import { IsString, IsNotEmpty, IsOptional } from "class-validator";

export class CreateTemplateDto {
  @IsString()
  @IsNotEmpty()
  kode: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  jenis: string;

  @IsOptional()
  @IsString()
  description?: string;
}