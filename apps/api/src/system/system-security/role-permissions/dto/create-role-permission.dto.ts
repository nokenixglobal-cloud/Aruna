//=======================================================================================
// apps\api\src\system\system-security\role-permissions\dto\create-role-permission.dto.ts
//=======================================================================================

import { IsNotEmpty, IsUUID, IsInt } from "class-validator";

export class CreateRolePermissionDto {
  @IsUUID()
  @IsNotEmpty()
  role_id: string;

  @IsInt()
  @IsNotEmpty()
  permission_id: number;
}