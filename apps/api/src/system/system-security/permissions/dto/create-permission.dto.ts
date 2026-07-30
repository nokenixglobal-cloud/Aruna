//====================================================================
// apps\api\src\system\system-security\permissions\dto\create-permission.dto.ts
//====================================================================

import { IsIn, IsNotEmpty, IsString } from "class-validator";

export class CreatePermissionDto {
  @IsString()
  @IsNotEmpty()
  feature_key: string;

  @IsString()
  @IsNotEmpty()
  @IsIn([
    "create",
    "read",
    "update",
    "delete",
    "approve",
    "export",
    "manage",
  ])
  action: string;
}