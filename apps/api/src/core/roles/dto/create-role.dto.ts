//===============================================
// apps\api\src\core\roles\dto\create-role.dto.ts
//===============================================

import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsUUID()
  scope_id: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}