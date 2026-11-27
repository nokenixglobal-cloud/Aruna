//======================================================
// apps\web\shared\unit-features\penjualan\hooks\useCustomer.ts
//======================================================

"use client";

import {
  useCallback,
  useState,
} from "react";

import type {
  Customer,
} from "../types/customer";

import type {
  Order,
} from "../types/order";

import {
  mapOrderToCart,
} from "../mappers/order.mapper";

import type {
  CartItem,
} from "../types/cart";

/* =====================================================
   DEFAULT CUSTOMER
===================================================== */

const DEFAULT_CUSTOMER: Customer = {
  name: "",
};

/* =====================================================
   HOOK
===================================================== */

export default function useCustomer() {

  /* ==========================================
     STATE
  ========================================== */

  const [
    customer,
    setCustomer,
  ] = useState<Customer>(
    DEFAULT_CUSTOMER,
  );

  const [
    sourceOrderId,
    setSourceOrderId,
  ] = useState<string | null>(
    null,
  );

  const [
    orderDp,
    setOrderDp,
  ] = useState(0);

  /* ==========================================
     RESET CUSTOMER
  ========================================== */

  const resetCustomer =
    useCallback(() => {

      setCustomer(
        DEFAULT_CUSTOMER,
      );

      setSourceOrderId(
        null,
      );

      setOrderDp(
        0,
      );

    }, []);

  /* ==========================================
     SELECT ORDER
  ========================================== */

  const selectOrder =
    useCallback((
      order: Order,
    ): CartItem[] => {

      setSourceOrderId(
        order.id,
      );

      setOrderDp(
        Number(
          order.dp_amount || 0,
        ),
      );

      setCustomer({

        name:
          order.customer_name || "",

        phone:
          order.customer_phone || "",

        address:
          order.customer_address || "",

      });

      return mapOrderToCart(
        order,
      );

    }, []);

  /* ==========================================
     RETURN
  ========================================== */

  return {

    customer,

    setCustomer,

    resetCustomer,

    sourceOrderId,

    orderDp,

    selectOrder,

  };

}