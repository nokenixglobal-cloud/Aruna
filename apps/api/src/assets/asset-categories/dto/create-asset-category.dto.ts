//======================================================================
// D:\aruna\apps\api\src\assets\asset-categories\dto\create-asset-category.dto.ts
//======================================================================

import {
  IsUUID,
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
} from "class-validator";

export class CreateAssetCategoryDto {

  @IsUUID()
  company_id: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  default_useful_life?: number;

  @IsOptional()
  @IsString()
  default_depreciation_method?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

}