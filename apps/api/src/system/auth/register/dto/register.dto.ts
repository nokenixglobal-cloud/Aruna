//===========================================================
// apps\api\src\system\auth\register\dto\register.dto.ts
//===========================================================

import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  nama: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  no_hp?: string;

  @IsString()
  @MinLength(8)
  password: string;
}
