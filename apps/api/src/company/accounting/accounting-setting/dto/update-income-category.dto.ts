//==============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\update-income-category.dto.ts
//==============================================================================================

import { IsOptional, IsString, IsBoolean } from "class-validator";
import { Transform } from "class-transformer";

export class UpdateIncomeCategoryDto {

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Transform(({ value }) => value === true || value === "true")
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  password?: string;

}