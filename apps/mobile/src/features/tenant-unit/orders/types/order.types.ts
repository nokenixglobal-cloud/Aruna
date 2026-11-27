//================================================================
//apps\mobile\src\features\tenant-unit\orders\types\order.types.ts
//================================================================
export type OrderMode = 'TENANT' | 'UNIT';
export type OrderPeriod = 'TODAY' | 'LAST_7_DAYS' | 'THIS_MONTH' | 'CUSTOM' | 'ALL';

export type OrderItem = {
  id: string; name: string; quantity: number; base_price: number; total_price: number;
  product_type?: string; production_status?: string; packing_status?: string;
};

export type Order = {
  id: string; order_number: string; order_date: string | null; status: string;
  payment_status: string; production_status: string; total_amount: number; dp_amount: number;
  customer_name: string | null; customer_phone: string | null; customer_address: string | null;
  pic_name: string | null; pic_phone: string | null; pickup_date: string | null; pickup_time: string | null;
  notes: string | null; shipping_method: string | null; shipping_courier: string | null;
  shipping_tracking_number: string | null; created_at: string | null; items: OrderItem[];
};

export type OrderFilters = { search: string; status: string; paymentStatus: string; productionStatus: string; period: OrderPeriod; startDate?: string; endDate?: string };
export type OrderSummary = { total: number; draft: number; unpaid: number; processing: number; completed: number; cancelled: number };
