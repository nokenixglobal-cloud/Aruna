//======================================================================
// D:\aruna\apps\api\src\assets\asset_conditions\dto\create-asset-condition.dto.ts
//======================================================================

import {
  IsUUID,
  IsString,
  IsOptional,
  IsBoolean,
} from "class-validator";

export class CreateAssetConditionDto {

  @IsOptional()
  @IsUUID()
  company_id?: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

}