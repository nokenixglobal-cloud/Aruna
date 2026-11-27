-- Tambahkan relasi brand untuk produk rakitan.
-- Jalankan satu kali pada database Aruna.

ALTER TABLE inventory.products_assembled
  ADD COLUMN IF NOT EXISTS brand_id uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'fk_products_assembled_brand'
      AND conrelid = 'inventory.products_assembled'::regclass
  ) THEN
    ALTER TABLE inventory.products_assembled
      ADD CONSTRAINT fk_products_assembled_brand
      FOREIGN KEY (brand_id)
      REFERENCES inventory.brand_configuration (id)
      ON UPDATE NO ACTION
      ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_products_assembled_brand_id
  ON inventory.products_assembled USING btree (brand_id);
