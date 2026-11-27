//======================================================
// apps/api/src/core/level-menus/dto/update-level-menu.dto.ts
//======================================================

import {

  IsInt,

  IsOptional,

  IsString,

  Min,

} from "class-validator";

/* =====================================================
   DTO
===================================================== */

export class UpdateLevelMenuDto {

  @IsOptional()

  @IsInt()

  @Min(0)

  level?: number;

  @IsOptional()

  @IsString()

  name?: string;

  @IsOptional()

  @IsString()

  description?: string;

  @IsOptional()

  @IsInt()

  @Min(0)

  order_number?: number;

  @IsOptional()

  is_active?: boolean;

}