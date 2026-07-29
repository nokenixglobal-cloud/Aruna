//==============================================================================
// D:\aruna\apps\api\src\assets\asset-locations\dto\create-asset-location.dto.ts
//==============================================================================

import { IsOptional, IsString, IsUUID, MaxLength } from "class-validator";

export class CreateAssetLocationDto {

  @IsOptional()
  @IsUUID()
  company_id?: string;

  @IsString()
  @MaxLength(150)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

}