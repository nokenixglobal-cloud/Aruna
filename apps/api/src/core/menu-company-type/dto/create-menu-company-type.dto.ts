//======================================================================
// apps/api/src/core/menu-company-type/dto/create-menu-company-type.dto.ts
//======================================================================

import {
  IsArray,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateMenuCompanyTypeDto {

  @IsString()
  company_type_kode: string;

  @IsArray()

  @IsUUID(
    "4",
    {
      each: true,
    },
  )
  menu_ids: string[];

}