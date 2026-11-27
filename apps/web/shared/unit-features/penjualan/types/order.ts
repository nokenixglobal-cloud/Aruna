//======================================================
// apps\web\shared\unit-features\penjualan\types\order.ts
//======================================================

/* =====================================================
   ORDER STATUS
===================================================== */

export type OrderStatus =
  | "draft"
  | "waiting_payment"
  | "paid"
  | "completed"
  | "cancelled";

/* =====================================================
   ORDER ITEM
===================================================== */

export interface OrderItem {
  id: string;
  product_id?: string | null;
  variant_id?: string | null;
  assembled_id?: string | null;
  name: string;
  quantity: number;
  unit_id?: string;
  price: number;
  subtotal?: number;
}

/* =====================================================
   ORDER
===================================================== */

export interface Order {
  id: string;

  order_number: string;

  status?: OrderStatus;

  customer_name?: string;

  customer_phone?: string;

  customer_address?: string;

  dp_amount?: number;

  items: OrderItem[];
}

/* =====================================================
   API ORDER
===================================================== */

export interface ApiOrder {
  id: string;

  order_number: string;

  status: string;

  customer_name?: string;

  customer_phone?: string;

  customer_address?: string;

  dp_amount?: number;

  items?: OrderItem[];
}

/* =====================================================
   PENDING ORDER
===================================================== */

export interface PendingOrder extends Order {
  status?: "waiting_payment";
}