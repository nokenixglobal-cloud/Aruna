//=================================================================
// D:\aruna\apps\api\src\settings\system\dto\system-settings.dto.ts
//=================================================================

export class UpdateSystemSettingsDto {
  timezone?: string;        // WIB, WITA, WIT
  language?: string;        // id, en
  date_format?: string;     // DD-MM-YYYY
  theme?: string;           // light, dark, auto
  maintenance?: boolean;

  updated_by?: string;      // user uuid
}
