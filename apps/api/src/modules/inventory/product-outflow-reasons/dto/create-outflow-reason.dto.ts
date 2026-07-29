//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-reasons\dto\create-outflow-reason.dto.ts
//=============================================================================

import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  IsInt,
} from "class-validator";

export class CreateOutflowReasonDto {
  @IsString()
  @MaxLength(50)
  code: string;

  @IsString()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsInt()
  sort_order?: number;

  @IsOptional()
  @IsString()
  scope?: string;
}