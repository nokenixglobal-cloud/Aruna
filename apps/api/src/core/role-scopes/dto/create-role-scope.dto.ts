//===========================================================
// apps\api\src\core\role-scopes\dto\create-role-scope.dto.ts
//===========================================================

import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";


export class CreateRoleScopeDto {

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;


  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;


  @IsOptional()
  @IsString()
  description?: string | null;


  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}