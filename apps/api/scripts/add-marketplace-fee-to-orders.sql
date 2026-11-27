-- Simpan potongan biaya admin yang ditanggung penjual pada setiap order marketplace.
ALTER TABLE inventory.orders
  ADD COLUMN IF NOT EXISTS marketplace_fee_amount numeric(18, 2) NOT NULL DEFAULT 0;
