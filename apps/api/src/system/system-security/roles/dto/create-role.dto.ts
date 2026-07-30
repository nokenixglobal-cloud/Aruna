//==============================================================
// apps\api\src\system\system-security\roles\dto\create-role.dto.ts
//==============================================================

import { IsIn, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(["super_admin", "owner", "admin", "staff", "viewer"])
  level?: string;

  @IsOptional()
  @IsIn(["system", "tenant", "public"])
  scope?: string;
}