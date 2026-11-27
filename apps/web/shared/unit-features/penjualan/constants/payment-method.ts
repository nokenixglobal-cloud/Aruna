
//======================================================
// apps\web\shared\unit-features\penjualan\constants\payment-method.ts
//======================================================

import type { PaymentMethod } from "../types/payment";

/* =====================================================
   PAYMENT METHODS
===================================================== */

export const PAYMENT_METHOD = {
  KAS: "KAS",
  BANK: "BANK",
  E_WALLET: "E-WALLET",
  QRIS: "QRIS",
  VA: "VA",
} as const satisfies Record<string, PaymentMethod>;

/* =====================================================
   PAYMENT METHOD OPTIONS
===================================================== */

export const PAYMENT_METHOD_OPTIONS = [
  {
    value: PAYMENT_METHOD.KAS,
    label: "Kas",
  },
  {
    value: PAYMENT_METHOD.BANK,
    label: "Transfer",
  },
  {
    value: PAYMENT_METHOD.E_WALLET,
    label: "E-Wallet",
  },
  {
    value: PAYMENT_METHOD.QRIS,
    label: "QRIS",
  },
  {
    value: PAYMENT_METHOD.VA,
    label: "Virtual Account",
  },
] as const;
