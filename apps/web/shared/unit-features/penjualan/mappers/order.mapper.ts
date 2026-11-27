//======================================================
// apps\web\shared\unit-features\penjualan\mappers\order.mapper.ts
//======================================================

import type {
  ApiOrder,
  Order,
  OrderItem,
} from "../types/order";

import type {
  CartItem,
} from "../types/cart";

/* =====================================================
   ORDER ITEM
===================================================== */

function mapOrderItem(item: any): OrderItem {
  return {
    id: String(item.id),

    product_id: item.product_id
      ? String(item.product_id)
      : null,

    variant_id: item.variant_id
      ? String(item.variant_id)
      : null,

    assembled_id: item.assembled_id
      ? String(item.assembled_id)
      : null,

    name: item.name,

    quantity: Number(
      item.quantity || 0,
    ),

    unit_id:
      item.unit_id || undefined,

    price: Number(
      item.price ??
      item.base_price ??
      item.total_price ??
      0,
    ),

    subtotal: Number(
      item.subtotal ??
      (
        Number(item.quantity || 0) *
        Number(item.price || 0)
      ),
    ),
  };
}
/* =====================================================
   ORDER
===================================================== */

export function mapOrder(
  order: ApiOrder,
): Order {

  return {
    id: order.id,

    order_number:
      order.order_number,

    status:
      order.status as any,

    customer_name:
      order.customer_name,

    customer_phone:
      order.customer_phone,

    customer_address:
      order.customer_address,

    dp_amount: Number(
      order.dp_amount || 0,
    ),

    items: Array.isArray(
      order.items,
    )
      ? order.items.map(
          mapOrderItem,
        )
      : [],
  };
}

/* =====================================================
   ORDER LIST
===================================================== */

export function mapOrders(
  orders: ApiOrder[],
): Order[] {

  return orders.map(
    mapOrder,
  );
}

/* =====================================================
   ORDER -> CART
===================================================== */

export function mapOrderToCart(
  order: Order,
): CartItem[] {
  return order.items.map((item) => ({
    id: String(
      item.assembled_id ||
      item.variant_id ||
      item.product_id ||
      item.id,
    ),

    product_id:
      item.product_id ?? null,

    variant_id:
      item.variant_id ?? null,

    assembled_id:
      item.assembled_id ?? null,

    name: item.name,

    qty: item.quantity,

    unit: item.unit_id,

    price: item.price,

    units: [],

    stock: 9999,
  }));
}