//======================================================
// apps\web\shared\unit-features\penjualan\hooks\useCheckout.ts
//======================================================

"use client";

import { useCallback, useState } from "react";

import CheckoutService from "../services/checkout.service";
import type { CheckoutPayload } from "../types/payment";
import type { PenjualanMode } from "../pages/PenjualanPage";

//======================================================
// PROPS
//======================================================

interface UseCheckoutProps {
  mode: PenjualanMode;
  entityId: string;
}

//======================================================
// HOOK
//======================================================

export default function useCheckout({
  mode,
  entityId,
}: UseCheckoutProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = useCallback(
    async (payload: CheckoutPayload) => {
      try {
        setLoading(true);
        setError(null);

        return await CheckoutService.checkout(
          entityId,
          mode,
          payload,
        );
      } catch (err: any) {
        setError(
          err?.message ?? "Checkout gagal.",
        );
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [entityId, mode],
  );

  return {
    loading,
    error,
    checkout,
  };
}