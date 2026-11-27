-- Persist the selected administrative regions on each user's profile.
ALTER TABLE core.user_profiles
  ADD COLUMN IF NOT EXISTS provinsi_id VARCHAR(20) NULL,
  ADD COLUMN IF NOT EXISTS kabupaten_id VARCHAR(20) NULL,
  ADD COLUMN IF NOT EXISTS kecamatan_id VARCHAR(20) NULL,
  ADD COLUMN IF NOT EXISTS desa_id VARCHAR(20) NULL;
