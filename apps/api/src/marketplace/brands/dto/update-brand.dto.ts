//===========================================================
// D:\aruna\apps\api\src\marketplace\brands\dto\update-brand.dto.ts
//===========================================================

import { IsOptional, IsString } from "class-validator";

export class UpdateBrandDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}