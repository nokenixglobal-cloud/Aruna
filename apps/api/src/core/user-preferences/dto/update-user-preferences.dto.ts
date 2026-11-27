//============================================================
// apps/api/src/core/user-preferences/dto/update-user-preferences.dto.ts
//============================================================

import {
  IsBoolean,
  IsOptional,
  IsObject,
  IsString,
} from "class-validator";

/* ============================================================
   UPDATE USER PREFERENCES
============================================================ */

export class UpdateUserPreferencesDto {

  /* ==========================================================
     NOTIFICATIONS
  ========================================================== */

  @IsOptional()
  @IsBoolean()
  notifications_enabled?: boolean;

  @IsOptional()
  @IsObject()
  notification_categories?: Record<string, unknown>;

  @IsOptional()
  @IsBoolean()
  notification_sound_enabled?: boolean;

  @IsOptional()
  @IsString()
  notification_sound_type?: string;

}
