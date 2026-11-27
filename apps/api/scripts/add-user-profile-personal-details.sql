-- Persist additional personal identity details entered on the user profile.
ALTER TABLE core.user_profiles
  ADD COLUMN IF NOT EXISTS tempat_lahir VARCHAR(150) NULL,
  ADD COLUMN IF NOT EXISTS tanggal_lahir DATE NULL,
  ADD COLUMN IF NOT EXISTS nik VARCHAR(32) NULL,
  ADD COLUMN IF NOT EXISTS npwp VARCHAR(32) NULL;
