export type CartItem = {
  id: string;
  cart_id: string;
  tenant_id?: string | null;
  unit_uuid?: string | null;
  store_name?: string;
  store_href?: string;
  product_name?: string;
  product_type?: "product" | "assembled";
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
  cart_id: string;
  tenant_id?: string | null;
  unit_uuid?: string | null;
  id?: string;
  type?: "tenant" | "unit";
  name: string;
  provinsi_name?: string | null;
  kabupaten_name?: string | null;
  shipping_postal_code?: string | null;
  href: string;
  item_count?: number;
  items: CartLine[];
};
export type CartStoreView = CartStore & { selectedCount: number; allSelected: boolean; partiallySelected: boolean };
export type CustomerOrder = { id: string; order_number: string; status?: string; payment_status?: string; total_amount?: number; created_at: string };
export type CartResponse = { items?: CartItem[]; stores?: Array<Omit<CartStore, "items">> };
