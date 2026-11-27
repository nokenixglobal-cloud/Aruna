CREATE SCHEMA IF NOT EXISTS settings;

CREATE TABLE IF NOT EXISTS settings.notification_settings (
  id bigserial PRIMARY KEY,
  smtp_host text NOT NULL DEFAULT '',
  smtp_port integer NOT NULL DEFAULT 587 CHECK (smtp_port BETWEEN 1 AND 65535),
  smtp_username text,
  smtp_password text,
  smtp_secure boolean NOT NULL DEFAULT false,
  sender_name text,
  sender_email text,
  whatsapp_api_key text,
  telegram_bot_token text,
  fcm_server_key text,
  webhook_url text,
  enable_email boolean NOT NULL DEFAULT false,
  enable_whatsapp boolean NOT NULL DEFAULT false,
  enable_telegram boolean NOT NULL DEFAULT false,
  enable_fcm boolean NOT NULL DEFAULT false,
  enable_webhook boolean NOT NULL DEFAULT false,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
