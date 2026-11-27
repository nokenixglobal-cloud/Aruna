//========================================================================================
//apps\mobile\src\features\tenant-unit\marketplace-orders\types\marketplace-order.types.ts
//========================================================================================
export type MarketplaceOrderMode = 'TENANT' | 'UNIT';
export type MarketplaceOrderStage = 'WAITING_PAYMENT' | 'PAID' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED' | 'OTHER';
export type MarketplaceOrderPeriod = 'TODAY' | 'LAST_7_DAYS' | 'THIS_MONTH' | 'ALL' | 'CUSTOM';

export type MarketplaceOrderItem = { id: string; name: string; quantity: number; base_price: number; total_price: number };
export type MarketplaceOrder = {
  id: string; order_number: string; order_date: string | null; created_at: string | null;
  status: string; payment_status: string; production_status: string; shipping_status: string | null;
  total_amount: number; dp_amount: number; customer_name: string | null; customer_phone: string | null;
  customer_email: string | null; customer_address: string | null; shipping_method: string | null;
  shipping_courier: string | null; shipping_service: string | null; shipping_tracking_number: string | null;
  pickup_date: string | null; pickup_time: string | null; notes: string | null; items: MarketplaceOrderItem[];
};

export type MarketplaceOrderFilter = { search: string; stage: MarketplaceOrderStage | ''; period: MarketplaceOrderPeriod; dateFrom: string; dateTo: string };
export type MarketplaceOrderSummary = { total: number; waitingPayment: number; paid: number; processing: number; completed: number; cancelled: number };
