//===========================================================
// D:\aruna\apps\api\src\marketplace\brands\dto\create-brand.dto.ts
//===========================================================

import { IsOptional, IsString } from "class-validator";

export class CreateBrandDto {
  @IsOptional()
  @IsString()
  kode?: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}