-- Seller shipping quotes for assembled marketplace orders.
-- Run once before using assembled-product checkout/quote actions.
CREATE SCHEMA IF NOT EXISTS marketplace;

CREATE TABLE IF NOT EXISTS marketplace.assembled_shipping_quotes (
  order_id uuid PRIMARY KEY REFERENCES inventory.orders(id) ON DELETE CASCADE,
  status varchar(20) NOT NULL DEFAULT 'PENDING_SELLER'
    CHECK (status IN ('PENDING_SELLER', 'OFFERED', 'ACCEPTED')),
  destination_postal_code varchar(10),
  courier varchar(50),
  service varchar(80),
  shipping_amount numeric(18,2),
  package_weight_kg numeric(12,3),
  package_length_cm numeric(12,2),
  package_width_cm numeric(12,2),
  package_height_cm numeric(12,2),
  offered_at timestamptz,
  accepted_at timestamptz,
  created_by_user_id uuid REFERENCES core.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_assembled_shipping_quotes_status
  ON marketplace.assembled_shipping_quotes (status, offered_at DESC);

-- Existing unpaid marketplace orders with assembled items also need a seller
-- quote before they can enter a payment session.
UPDATE inventory.orders o
SET status = 'WAITING_SELLER_SHIPPING_QUOTE',
    shipping_status = 'QUOTE_PENDING',
    updated_at = NOW()
WHERE o.customer_user_id IS NOT NULL
  AND UPPER(COALESCE(o.payment_status, '')) IN ('UNPAID', 'PENDING')
  AND EXISTS (
    SELECT 1 FROM inventory.order_items oi
    WHERE oi.order_id = o.id AND oi.product_type = 'assembled'
  )
  AND NOT EXISTS (
    SELECT 1 FROM marketplace.assembled_shipping_quotes q
    WHERE q.order_id = o.id AND q.status IN ('OFFERED', 'ACCEPTED')
  );

INSERT INTO marketplace.assembled_shipping_quotes (order_id, status)
SELECT o.id, 'PENDING_SELLER'
FROM inventory.orders o
WHERE o.customer_user_id IS NOT NULL
  AND UPPER(COALESCE(o.payment_status, '')) IN ('UNPAID', 'PENDING')
  AND UPPER(COALESCE(o.shipping_status, '')) = 'QUOTE_PENDING'
  AND EXISTS (
    SELECT 1 FROM inventory.order_items oi
    WHERE oi.order_id = o.id AND oi.product_type = 'assembled'
  )
ON CONFLICT (order_id) DO NOTHING;
