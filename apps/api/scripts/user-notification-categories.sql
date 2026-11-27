ALTER TABLE core.user_preferences
  ADD COLUMN IF NOT EXISTS notification_categories jsonb NOT NULL
  DEFAULT '{"transaksi":true,"chat":true,"promo":true,"system":true}'::jsonb;

UPDATE core.user_preferences
SET notification_categories = '{"transaksi":true,"chat":true,"promo":true,"system":true}'::jsonb
WHERE notification_categories IS NULL;
