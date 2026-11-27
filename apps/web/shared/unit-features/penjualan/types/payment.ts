//======================================================
// apps\web\shared\unit-features\penjualan\types\payment.ts
//======================================================
import type {
  BankPaymentChannel,
} from "@/shared/base-features/cash-accounts/types/cash-account.types";
/* =====================================================
   PAYMENT METHOD
===================================================== */

export type PaymentMethod =
  | "KAS"
  | "BANK"
  | "E-WALLET"
  | "QRIS"
  | "VA";

/* =====================================================
   PAYMENT MODE
===================================================== */

export type PaymentMode =
  | "full"
  | "dp";

/* =====================================================
   PAYMENT
===================================================== */

export interface Payment {
  method: PaymentMethod;
  payMode: "full" | "dp";
  paid: number;
  total: number;
  remaining: number;

  cash_account_id?: string | null;
  payment_channel?: BankPaymentChannel | null;
}

/* =====================================================
   QRIS
===================================================== */

export interface GenerateQrPayload {
  orderNumber: string;
  amount: number;
}

export interface PaymentQr {
  provider: string;
  reference: string;
  qrString: string;
  qrImage: string;
  expiredAt: string;
}

export interface PaymentStatus {
  reference: string;
  status:
    | "pending"
    | "paid"
    | "expired"
    | "failed"
    | "cancelled";
  paidAt?: string;
}

/* =====================================================
   PAYMENT RESULT
===================================================== */

export interface PaymentResult {
  success: boolean;
  method: PaymentMethod;
  payMode: PaymentMode;
  reference: string;
  message: string;
  transaction_id?: string;
  invoice_number?: string;
}

/* =====================================================
   CHECKOUT PAYLOAD
===================================================== */

export interface CheckoutPayload {
  tenant_id?: string | null;
  customer: unknown;
  payment: Payment;
  cash_account_id?: string | null;
  order_id?: string | null;
  warehouse_id?: string | null;
  totals: {
    subtotal: number;
    discount: number;
    tax: number;
    service: number;
    grand_total: number;
  };
  items: unknown[];
}