-- Add separate evidence fields for Check Out without changing existing records.
ALTER TABLE companies.company_absensi
  ADD COLUMN IF NOT EXISTS checkout_latitude double precision,
  ADD COLUMN IF NOT EXISTS checkout_longitude double precision,
  ADD COLUMN IF NOT EXISTS foto_selfie_checkout text;
