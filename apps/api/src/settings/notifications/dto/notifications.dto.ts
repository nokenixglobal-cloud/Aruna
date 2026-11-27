import { IsBoolean, IsEmail, IsInt, IsOptional, IsString, IsUrl, Max, MaxLength, Min, ValidateIf } from "class-validator";

export class UpdateNotificationSettingsDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  smtp_host?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  smtp_port?: number;

  @IsOptional()
  @IsString()
  @MaxLength(320)
  smtp_username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4096)
  smtp_password?: string;

  @IsOptional()
  @IsBoolean()
  smtp_secure?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  sender_name?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== "")
  @IsEmail()
  @MaxLength(320)
  sender_email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4096)
  whatsapp_api_key?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4096)
  telegram_bot_token?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4096)
  fcm_server_key?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== "")
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(2048)
  webhook_url?: string;

  @IsOptional()
  @IsBoolean()
  enable_email?: boolean;

  @IsOptional()
  @IsBoolean()
  enable_whatsapp?: boolean;

  @IsOptional()
  @IsBoolean()
  enable_telegram?: boolean;

  @IsOptional()
  @IsBoolean()
  enable_fcm?: boolean;

  @IsOptional()
  @IsBoolean()
  enable_webhook?: boolean;
}

export class CreateNotificationTemplateDto {
  template_key: string;
  template_name: string;
  subject?: string;
  content_html: string;
  content_text?: string;
  variables?: string[];
  updated_by?: string;
}

export class UpdateNotificationTemplateDto {
  id: number;
  template_name?: string;
  subject?: string;
  content_html?: string;
  content_text?: string;
  variables?: string[];
  updated_by?: string;
}

export class DeleteNotificationTemplateDto {
  id: number;
}
