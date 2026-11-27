-- Per-administrator notification sound preference.
-- Run once after admin-settings-operational.sql.
BEGIN;

CREATE SCHEMA IF NOT EXISTS system;

CREATE TABLE IF NOT EXISTS system.admin_notification_preferences (
  admin_user_id uuid PRIMARY KEY REFERENCES core.users(id) ON DELETE CASCADE,
  sound_enabled boolean NOT NULL DEFAULT false,
  sound_type varchar(30) NOT NULL DEFAULT 'soft_chime'
    CHECK (sound_type IN ('soft_chime', 'double_chime', 'warm_bell', 'gentle_ping')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
