//======================================================
// apps/api/src/core/level-menus/dto/create-level-menu.dto.ts
//======================================================

import {

  IsInt,

  IsNotEmpty,

  IsOptional,

  IsString,

  Min,

} from "class-validator";

/* =====================================================
   DTO
===================================================== */

export class CreateLevelMenuDto {

  @IsInt()

  @Min(0)

  level: number;

  @IsString()

  @IsNotEmpty()

  name: string;

  @IsOptional()

  @IsString()

  description?: string;

  @IsOptional()

  @IsInt()

  @Min(0)

  order_number?: number;

}