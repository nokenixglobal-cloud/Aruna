//=====================================================================
// apps/api/src/core/menu_system/dto/create-menu-system.dto.ts
//=====================================================================

import {
  IsArray,
  IsUUID,
} from "class-validator";

export class CreateMenuSystemDto {

  @IsArray()
  @IsUUID(
    "4",
    {
      each: true,
    },
  )
  menu_ids: string[];
}

