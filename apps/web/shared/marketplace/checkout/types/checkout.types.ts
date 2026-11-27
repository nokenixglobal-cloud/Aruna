//============================================================
//apps\web\shared\marketplace\checkout\types\checkout.types.ts
//============================================================

import type { MarketplaceBankAccount, MarketplacePaymentChoice, MarketplacePaymentMethod } from "../../payment/types/payment.types";

export type CheckoutCartItem = {
  id: string;
  cart_id?: string;
  tenant_id?: string | null;
  unit_uuid?: string | null;
  store_name?: string;
  store_href?: string;
  product_name?: string;
  product_type?: "product" | "assembled";
  product_id?: string | null;
  product_variant_id?: string | null;
  assembled_id?: string | null;
  assembled_spec?: { width?: number; height?: number; depth?: number; unit?: string } | null;
  variant_name?: string | null;
  qty: number;
  price_snapshot: number;
  subtotal: number;
  product_weight_kg?: number | null;
};

export type CheckoutLine = CheckoutCartItem & { ids: string[]; groupKey: string };
export type CheckoutStore = { cart_id: string; name: string; href: string; items: CheckoutLine[] };
export type CheckoutFormValues = { name: string; phone: string; email: string; address: string; notes: string };
export type SavedAddress = {
  id: string;
  label?: string | null;
  recipient_name?: string;
  phone?: string;
  address_line?: string;
  rt_rw?: string;
  village?: string;
  district?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  delivery_notes?: string;
  provinsi_id?: string;
  kabupaten_id?: string;
  kecamatan_id?: string;
  desa_id?: string;
  is_primary?: boolean;
};
export type ShippingRate = {
  courier_code?: string;
  courier_name?: string;
  courier_service_code?: string;
  courier_service_name?: string;
  price?: number;
  duration?: string;
  description?: string;
  available?: boolean;
  enabled_in_account?: boolean;
  unavailable_reason?: string | null;
};
export type StoreShipping = {
  rates: ShippingRate[];
  services: ShippingRate[];
  selectedRate: ShippingRate | null;
  loading: boolean;
  message: string;
  configured: boolean;
  manualQuote: boolean;
  autoSelected?: boolean;
};
export type CheckoutOrder = { id: string; order_number: string; cart_id?: string; total_amount?: number; store_name?: string; shipping_status?: string };
export type CheckoutFeeEstimate = { fee_amount: number; enabled: boolean; fee_payer: "SELLER"; loading?: boolean; failed?: boolean };
export type SystemCheckoutPaymentMethod = MarketplacePaymentMethod;
export type SystemCheckoutBankAccount = MarketplaceBankAccount;
export type CheckoutPaymentChoice = MarketplacePaymentChoice;
export type CheckoutPaymentSession = {
  id: string;
  provider: "mock" | "xendit";
  method: string;
  method_type?: string;
  channel_code: string;
  reference: string;
  amount: number;
  status: "PENDING" | "PAID" | "EXPIRED" | "FAILED";
  expires_at: string;
  instructions: { title: string; account_number?: string; account_name?: string; bank_name?: string; bank_logo?: string; qr_payload?: string; note: string; simulated: boolean; order_numbers: string[] };
};

