//==============================================================================
// D:\aruna\apps\api\src\assets\asset-locations\dto\update-asset-location.dto.ts
//==============================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateAssetLocationDto } from "./create-asset-location.dto";
import { IsOptional, IsBoolean } from "class-validator";

export class UpdateAssetLocationDto extends PartialType(CreateAssetLocationDto) {

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

}