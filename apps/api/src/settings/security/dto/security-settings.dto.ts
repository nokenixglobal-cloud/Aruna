//=====================================================================
// D:\aruna\apps\api\src\settings\security\dto\security-settings.dto.ts
//=====================================================================

export class UpdateSecuritySettingsDto {
  min_password_length?: number;
  require_number?: boolean;
  require_symbol?: boolean;
  require_uppercase?: boolean;
  password_expiry_days?: number;

  two_fa_mode?: string;
  login_attempt_limit?: number;
  lockout_minutes?: number;
  enable_captcha?: boolean;

  updated_by?: string;
}
