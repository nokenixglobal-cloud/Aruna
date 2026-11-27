//============================================================
// apps/api/src/core/user-preferences/dto/update-theme-preferences.dto.ts
//============================================================

import {
  IsIn,
  IsObject,
  IsOptional,
  IsString,
} from "class-validator";

/* ============================================================
   UPDATE THEME PREFERENCES
============================================================ */

export class UpdateThemePreferencesDto {

  /* ==========================================================
     MODE
  ========================================================== */

  @IsOptional()
  @IsIn(["light", "dark"])
  theme_mode?: "light" | "dark";

  /* ==========================================================
     PRESET COLOR

     Nilai ini mengikuti 10 preset
     yang tersedia di frontend.
  ========================================================== */

  @IsOptional()
  @IsString()
  @IsIn([
    "blue",
    "cyan",
    "emerald",
    "green",
    "purple",
    "indigo",
    "orange",
    "amber",
    "rose",
    "red",
  ])
  theme_color?: string;

  /* ==========================================================
     CUSTOM THEME

     Jika null:
     kembali menggunakan preset.

     Jika object:
     menggunakan custom palette user.
  ========================================================== */

  @IsOptional()
  @IsObject()
  custom_theme?: Record<string, unknown> | null;
}