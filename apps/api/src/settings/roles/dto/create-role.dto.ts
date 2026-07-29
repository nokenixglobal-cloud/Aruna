//============================================================
// D:\aruna\apps\api\src\settings\roles\dto\create-role.dto.ts
//============================================================

import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export enum RoleLevel {
  VIEWER = 'viewer',
  STAFF = 'staff',
  OWNER = 'owner',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

export class CreateRoleDto {
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  /**
   * Terima "level" (backend standard)
   * Aman walau FE pernah kirim "role"
   */
  @IsEnum(RoleLevel)
  @Transform(({ obj }) => obj.level ?? obj.role)
  level: RoleLevel;
}
