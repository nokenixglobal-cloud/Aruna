//======================================================
// apps\web\shared\unit-features\penjualan\hooks\useCart.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { calculateCartSummary } from "../utils/calculator";
import type { CartItem } from "../types/cart";
import type { Product, ProductUnit } from "../types/product";
import type { PosSettings } from "../types/settings";

//======================================================
// PROPS
//======================================================

interface UseCartProps {
  products: Product[];
  settings: PosSettings;
}

//======================================================
// HELPERS
//======================================================

function normalizeUnits(
  product: Product,
  fallbackUnits: ProductUnit[] = [],
): ProductUnit[] {
  if (Array.isArray(product.units) && product.units.length > 0) {
    return product.units.map((unit) => ({
      unit_id: String(unit.unit_id),
      name: String(unit.name),
      price: Number(unit.price ?? 0),
      is_base: Boolean(unit.is_base),
    }));
  }

  if (fallbackUnits.length > 0) {
    return fallbackUnits;
  }

  return [
    {
      unit_id: "",
      name: product.unit ?? "Pcs",
      price: Number(product.price ?? 0),
      is_base: true,
    },
  ];
}

function getBaseUnit(units: ProductUnit[]) {
  return units.find((unit) => unit.is_base) ?? units[0];
}

//======================================================
// HOOK
//======================================================

export default function useCart({
  products,
  settings,
}: UseCartProps) {
  const [cart, setCart] = useState<CartItem[]>([]);

  //====================================================
  // STOCK
  //====================================================

  const getStock = useCallback(
    (id: string) => {
      const product = products.find(
        (item) => String(item.id) === String(id),
      );

      return Math.max(Number(product?.stock ?? 0), 0);
    },
    [products],
  );

  //====================================================
  // ADD TO CART
  //====================================================

  const addToCart = useCallback(
    (product: Product) => {
      const stock = Math.max(
        Number(product.stock ?? 0),
        0,
      );

      if (stock <= 0) {
        return;
      }

      setCart((previous) => {
        const existing = previous.find(
          (item) =>
            String(item.id) === String(product.id),
        );

        const units = normalizeUnits(
          product,
          existing?.units ?? [],
        );

        if (existing) {
          if (existing.qty >= stock) {
            return previous;
          }

            return previous.map((item) =>
              String(item.id) === String(product.id)
                ? {
                    ...item,
                    qty: item.qty + 1,
                    stock,
                    units,

                    warehouse_id:
                      product.warehouse_id ??
                      item.warehouse_id ??
                      null,

                    warehouse:
                      product.warehouse ??
                      item.warehouse,

                    stocks:
                      product.stocks ??
                      item.stocks ??
                      [],
                  }
                : item,
            );
        }

        const baseUnit = getBaseUnit(units);

        const newItem: CartItem = {
          id: String(product.id),
          product_id:
            product.product_id ??
            product.id,
          variant_id:
            product.variant_id ?? null,
          assembled_id: null,
          name: product.name,
          qty: 1,
          stock,
          unit: baseUnit?.unit_id,
          price:
            baseUnit?.price ??
            Number(product.price ?? 0),
          units,

          // Warehouse yang akan digunakan saat checkout
          warehouse_id:
            product.warehouse_id ?? null,

          warehouse:
            product.warehouse,

          stocks:
            product.stocks ?? [],

          image_url:
            product.image_url,
        };

        return [...previous, newItem];
      });
    },
    [],
  );

  //====================================================
  // UPDATE QUANTITY
  //====================================================

  const updateQty = useCallback(
    (id: string, qty: number) => {
      setCart((previous) =>
        previous.map((item) => {
          if (String(item.id) !== String(id)) {
            return item;
          }

          const stock = Math.max(
            Number(item.stock ?? getStock(id)),
            0,
          );

          if (stock <= 0) {
            return item;
          }

          const safeQty = Math.min(
            Math.max(Number(qty) || 1, 1),
            stock,
          );

          return {
            ...item,
            qty: safeQty,
          };
        }),
      );
    },
    [getStock],
  );

  //====================================================
  // UPDATE UNIT
  //====================================================

  const updateUnit = useCallback(
    (id: string, unitId: string) => {
      setCart((previous) =>
        previous.map((item) => {
          if (String(item.id) !== String(id)) {
            return item;
          }

          const selected = item.units.find(
            (unit) =>
              String(unit.unit_id) ===
              String(unitId),
          );

          if (!selected) {
            return item;
          }

          return {
            ...item,
            unit: selected.unit_id,
            price: Number(selected.price ?? 0),
          };
        }),
      );
    },
    [],
  );

  //====================================================
  // REMOVE / CLEAR / REPLACE
  //====================================================

  const removeItem = useCallback(
    (id: string) => {
      setCart((previous) =>
        previous.filter(
          (item) =>
            String(item.id) !== String(id),
        ),
      );
    },
    [],
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const replaceCart = useCallback(
    (items: CartItem[]) => {
      setCart(Array.isArray(items) ? items : []);
    },
    [],
  );

  //====================================================
  // STOCK SYNC
  //====================================================
  useEffect(() => {
    setCart((previous) => {
      const nextCart: CartItem[] = [];

      for (const item of previous) {
        const productExists = products.some(
          (product) =>
            String(product.id) === String(item.id),
        );

        // Item dari pending order / assembled product
        // tidak selalu tersedia di products POS.
        // Jangan hapus item hanya karena tidak ditemukan.
        if (!productExists) {
          nextCart.push(item);
          continue;
        }

        const stock = getStock(item.id);

        if (stock <= 0) {
          continue;
        }

        nextCart.push({
          ...item,
          stock,
          qty: Math.min(
            Math.max(item.qty, 1),
            stock,
          ),
        });
      }

      return nextCart;
    });
  }, [products, getStock]);

  //====================================================
  // SUMMARY
  //====================================================

  const summary = useMemo(
    () =>
      calculateCartSummary(cart, {
        discount: settings.defaultDiscount,
        taxRate: settings.taxRate,
        serviceRate: settings.serviceRate,
      }),
    [cart, settings],
  );

  //====================================================
  // RETURN
  //====================================================

  return {
    cart,

    addToCart,
    updateQty,
    updateUnit,
    removeItem,
    clearCart,
    replaceCart,

    summary,

    subtotal: summary.subtotal,
    discount: summary.discount,
    dpp: summary.dpp,
    tax: summary.tax,
    service: summary.service,
    grandTotal: summary.grandTotal,
  };
}