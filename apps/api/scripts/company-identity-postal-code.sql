-- Add postal code to the official company identity address.
ALTER TABLE companies.company
  ADD COLUMN IF NOT EXISTS postal_code VARCHAR(5);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'company_postal_code_format_check'
      AND conrelid = 'companies.company'::regclass
  ) THEN
    ALTER TABLE companies.company
      ADD CONSTRAINT company_postal_code_format_check
      CHECK (postal_code IS NULL OR postal_code ~ '^[0-9]{5}$');
  END IF;
END
$$;
