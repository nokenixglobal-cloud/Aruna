-- Per-user sound preference for in-app notifications.
ALTER TABLE core.user_preferences
  ADD COLUMN IF NOT EXISTS notification_sound_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS notification_sound_type varchar(30) NOT NULL DEFAULT 'soft_chime';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'ck_user_preferences_notification_sound_type'
      AND conrelid = 'core.user_preferences'::regclass
  ) THEN
    ALTER TABLE core.user_preferences
      ADD CONSTRAINT ck_user_preferences_notification_sound_type
      CHECK (notification_sound_type IN ('soft_chime', 'double_chime', 'warm_bell', 'gentle_ping'));
  END IF;
END $$;
