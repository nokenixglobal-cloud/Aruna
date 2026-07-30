//==========================================================
// apps\api\src\app-users\profile\dto\change-password.dto.ts
//==========================================================

import { IsString, MinLength } from "class-validator";

export class ChangePasswordDto {
  @IsString()
  current_password: string;

  @IsString()
  @MinLength(8)
  new_password: string;
}
