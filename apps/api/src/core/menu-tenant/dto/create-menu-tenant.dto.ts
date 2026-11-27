//====================================================
// apps\api\src\core\menu-tenant\dto\create-menu-tenant.dto.ts
//====================================================

import {
  IsArray,
  IsUUID,
} from "class-validator";

export class CreateMenuTenantDto {

  @IsArray()

  @IsUUID(
    "4",
    {
      each: true,
    },
  )
  menu_ids: string[];

}