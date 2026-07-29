//======================================================================
// D:\aruna\apps\api\src\assets\asset-status\dto\create-asset-status.dto.ts
//======================================================================

import {
  IsUUID,
  IsString,
  IsOptional,
  IsBoolean,
} from "class-validator";

export class CreateAssetStatusDto {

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