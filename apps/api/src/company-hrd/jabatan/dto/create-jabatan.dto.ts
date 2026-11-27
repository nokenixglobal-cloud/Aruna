//===========================================================
// apps\api\src\company-hrd\jabatan\dto\create-jabatan.dto.ts
//===========================================================

import {
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

import { Transform } from "class-transformer";

export class CreateJabatanDto {
  @IsString()
  @MaxLength(150)
  @Transform(({ value }) => value?.trim())
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Transform(({ value }) => value?.trim())
  description?: string;
}