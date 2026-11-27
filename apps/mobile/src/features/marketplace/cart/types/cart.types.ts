//=============================================================
//apps\mobile\src\features\marketplace\cart\types\cart.types.ts
//=============================================================
export type CartItem = {
  id: string;
  cart_id: string;
  tenant_id?: string | null;
  unit_uuid?: string | null;
  store_name?: string;
  store_href?: string;
  product_name?: string;
  product_type?: 'product' | 'assembled';
  product_id?: string | null;
  product_variant_id?: string | null;
  variant_name?: string | null;
  assembled_id?: string | null;
  assembled_spec?: { width?: number; height?: number; depth?: number; unit?: string; qty?: number } | null;
  price_snapshot: number;
  qty: number;
  subtotal: number;
  product_weight_kg?: number | null;
};
export type CartLine = CartItem & { ids: string[]; groupKey: string };
export type CartStore = {
  cart_id: string; tenant_id?: string | null; unit_uuid?: string | null; name: string;
  provinsi_name?: string | null; kabupaten_name?: string | null; shipping_postal_code?: string | null;
  href: string; items: CartLine[];
};
export type CartResponse = { items?: CartItem[]; stores?: Array<Omit<CartStore, 'items'>> };
export type CustomerOrder = { id: string; order_number: string; status?: string; payment_status?: string; total_amount?: number; created_at: string };
export type AddToCartPayload = {
  product_type?: 'product' | 'assembled'; product_id?: string; product_variant_id?: string;
  assembled_id?: string; assembled_spec?: Record<string, unknown>; qty: number; price: number;
};
