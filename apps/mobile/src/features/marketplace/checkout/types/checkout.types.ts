//=====================================================================
//apps\mobile\src\features\marketplace\checkout\types\checkout.types.ts
//=====================================================================
import type { CartItem } from '../../cart/types/cart.types';

export type CheckoutItem = CartItem & { ids: string[]; groupKey: string };
export type CheckoutStore = { cart_id: string; name: string; items: CheckoutItem[] };
export type CheckoutForm = { name: string; phone: string; email: string; address: string; notes: string };
export type SavedAddress = { id: string; label?: string; recipient_name?: string; phone?: string; address_line?: string; rt_rw?: string; village?: string; district?: string; city?: string; province?: string; postal_code?: string; delivery_notes?: string; provinsi_id?: string; kabupaten_id?: string; kecamatan_id?: string; desa_id?: string; is_primary?: boolean };
export type ShippingRate = { courier_code?: string; courier_name?: string; courier_service_code?: string; courier_service_name?: string; price?: number; duration?: string; description?: string; available?: boolean; unavailable_reason?: string | null };
export type PaymentMethod = { id: string; code: string; name: string; type: string; icon?: string | null; description?: string | null };
export type BankAccount = { id: string; account_name: string; account_number?: string | null; account_holder_name?: string | null; account_code?: string | null; bank_name?: string | null; bank_logo?: string | null };
export type PaymentSession = { id: string; provider: 'mock' | 'xendit'; method: string; method_type?: string; channel_code: string; reference: string; amount: number; status: 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED'; expires_at: string; instructions: { title: string; account_number?: string; account_name?: string; bank_name?: string; bank_logo?: string; qr_payload?: string; note: string; simulated: boolean; order_numbers: string[] } };
export type CheckoutOrder = { id: string; order_number: string; total_amount?: number; store_name?: string; cart_id?: string };
