//======================================================================
// D:\aruna\apps\api\src\settings\notifications\dto\notifications.dto.ts
//======================================================================

export class UpdateNotificationSettingsDto {
  smtp_host?: string;
  smtp_port?: number;
  smtp_username?: string;
  smtp_password?: string;
  smtp_secure?: boolean;

  sender_name?: string;
  sender_email?: string;

  whatsapp_api_key?: string;
  telegram_bot_token?: string;
  fcm_server_key?: string;
  webhook_url?: string;

  enable_email?: boolean;
  enable_whatsapp?: boolean;
  enable_telegram?: boolean;
  enable_fcm?: boolean;
  enable_webhook?: boolean;

  updated_by?: string;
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
