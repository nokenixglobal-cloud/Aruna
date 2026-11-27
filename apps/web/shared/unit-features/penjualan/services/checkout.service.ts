//======================================================
// apps\web\shared\unit-features\penjualan\services\checkout.service.ts
//======================================================

import type {
  CheckoutPayload,
  PaymentResult,
} from "../types/payment";

import type {
  PenjualanMode,
} from "../pages/PenjualanPage";

/* =====================================================
   SERVICE
===================================================== */

export default class CheckoutService {
  static async checkout(
    entityId: string,
    mode: PenjualanMode,
    payload: CheckoutPayload,
  ): Promise<PaymentResult> {
    const requestPayload: CheckoutPayload = {
      ...payload,
      ...(mode === "TENANT"
        ? {
            tenant_id: entityId,
          }
        : {
            tenant_id: null,
          }),
    };

    const response = await fetch(
      `/api/seller/${entityId}/pos/checkout`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestPayload),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.message ||
          "Checkout gagal.",
      );
    }

    return {
      success: true,
      method: payload.payment.method,
      payMode: payload.payment.payMode,
      reference:
        result?.payment_reference ||
        result?.reference ||
        result?.transaction_id ||
        "",
      message:
        result?.message ||
        "Checkout berhasil.",
      transaction_id:
        result?.transaction_id,
      invoice_number:
        result?.invoice_number,
    };
  }
}