//===========================================================
// apps\api\src\core\permissions\dto\create-permission.dto.ts
//===========================================================

import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { STANDARD_PERMISSION_ACTIONS } from "../permission-actions";

export class CreatePermissionDto {
  @IsString()
  @IsNotEmpty()
  feature_key: string;

  @IsString()
  @IsNotEmpty()
  @IsIn([...STANDARD_PERMISSION_ACTIONS])
  action: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
