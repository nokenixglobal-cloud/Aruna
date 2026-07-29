//=============================================================================================
// D:\aruna\apps\api\src\marketplace\brand-configuration\dto\update-brand-configuration.dto.ts
//=============================================================================================

import { IsArray, ArrayNotEmpty, IsString } from "class-validator";

export class UpdateBrandConfigurationDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true }) 
  brand_ids!: string[];
}