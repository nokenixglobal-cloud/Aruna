//===========================================================
// apps\api\src\core\role-scopes\dto\update-role-scope.dto.ts
//===========================================================

import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";


export class UpdateRoleScopeDto {

  /* =========================================================
     CODE
  ========================================================= */

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code?: string;


  /* =========================================================
     NAME
  ========================================================= */

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name?: string;


  /* =========================================================
     DESCRIPTION
  ========================================================= */

  @IsOptional()
  @IsString()
  description?: string | null;


  /* =========================================================
     ACTIVE
  ========================================================= */

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}