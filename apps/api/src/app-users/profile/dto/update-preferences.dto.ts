//=============================================================
// apps\api\src\app-users\profile\dto\update-preferences.dto.ts
//=============================================================

import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";

export class UpdatePreferencesDto {
  @IsOptional()
  @IsIn(["light", "dark", "system"])
  theme?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsBoolean()
  email_notification?: boolean;

  @IsOptional()
  @IsBoolean()
  promo_notification?: boolean;
}
