//=====================================================================
//apps\web\app\profile\(akun-saya)\orders\types\customer-order.types.ts
//=====================================================================
export type OrderItem = {
  id: string;
  name: string;
  quantity: number;
  total_price: number;
};

export type CustomerOrder = {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  total_amount: number;
  shipping_method?: string | null;
  shipping_courier?: string | null;
  shipping_service?: string | null;
  shipping_cost?: number | null;
  shipping_tracking_number?: string | null;
  shipping_status?: string;
  shipping_quote?: { status: string; courier?: string; service?: string; shipping_amount?: number; packaging_amount?: number; package_weight_kg?: number; package_length_cm?: number; package_width_cm?: number; package_height_cm?: number; estimated_min_days?: number; estimated_max_days?: number; offered_at?: string } | null;
  created_at: string;
  items: OrderItem[];
};

