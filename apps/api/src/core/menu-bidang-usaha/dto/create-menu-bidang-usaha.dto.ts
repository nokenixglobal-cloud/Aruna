//=====================================================================
// apps/api/src/core/menu_bidang_usaha/dto/create-menu-bidang-usaha.dto.ts
//=====================================================================

import {
  IsArray,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateMenuBidangUsahaDto {

  @IsUUID("4")
  bidang_usaha_id: string;

  @IsArray()
  @IsUUID(
    "4",
    {
      each: true,
    },
  )
  menu_ids: string[];

}