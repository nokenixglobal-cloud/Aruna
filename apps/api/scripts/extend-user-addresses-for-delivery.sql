-- Extend saved delivery addresses with detailed delivery and region data.
ALTER TABLE core.user_addresses
  ADD COLUMN IF NOT EXISTS rt_rw VARCHAR(20) NULL,
  ADD COLUMN IF NOT EXISTS village VARCHAR(150) NULL,
  ADD COLUMN IF NOT EXISTS district VARCHAR(150) NULL,
  ADD COLUMN IF NOT EXISTS delivery_notes TEXT NULL,
  ADD COLUMN IF NOT EXISTS provinsi_id VARCHAR(20) NULL,
  ADD COLUMN IF NOT EXISTS kabupaten_id VARCHAR(20) NULL,
  ADD COLUMN IF NOT EXISTS kecamatan_id VARCHAR(20) NULL,
  ADD COLUMN IF NOT EXISTS desa_id VARCHAR(20) NULL;
