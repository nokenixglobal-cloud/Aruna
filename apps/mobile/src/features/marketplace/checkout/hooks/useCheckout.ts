//==================================================================
//apps\mobile\src\features\marketplace\checkout\hooks\useCheckout.ts
//==================================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { getIdentityRedirect } from '@/lib/auth/identity-readiness';
import { checkoutSelectedItems, checkoutSubtotal, groupCheckoutItems } from '../utils/checkout.utils';
import { createPaymentSession, fetchMarketplaceFeeEstimates, fetchPaymentSession, fetchShippingRates, loadCheckoutResources, simulatePaidPayment, submitCheckoutOrders } from '../services/checkout.service';
import type { BankAccount, CheckoutForm, CheckoutOrder, PaymentMethod, PaymentSession, SavedAddress, ShippingRate } from '../types/checkout.types';

type StoreShippingState = { services: ShippingRate[]; selectedRate: ShippingRate | null; loading: boolean; configured: boolean; manualQuote: boolean; message: string };
const emptyForm: CheckoutForm = { name: '', phone: '', email: '', address: '', notes: '' };
const isBankPayment = (method?: PaymentMethod) => Boolean(method && !/QRIS|\bQR\b/i.test(`${method.type} ${method.code} ${method.name}`) && /BANK|TRANSFER|VIRTUAL.?ACCOUNT|\bVA\b/i.test(`${method.type} ${method.code} ${method.name}`));

export function useCheckout() {
  const { token } = useAuth();
  const params = useLocalSearchParams<{ itemIds?: string }>();
  const [items, setItems] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [form, setForm] = useState<CheckoutForm>(emptyForm);
  const [postalCode, setPostalCode] = useState('');
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [banks, setBanks] = useState<BankAccount[]>([]);
  const [paymentMethodId, setPaymentMethodId] = useState('');
  const [bankAccountId, setBankAccountId] = useState<string | null>(null);
  const [shipping, setShipping] = useState<Record<string, StoreShippingState>>({});
  const [fees, setFees] = useState<Record<string, { fee_amount: number; enabled: boolean }>>({});
  const [orders, setOrders] = useState<CheckoutOrder[]>([]);
  const [session, setSession] = useState<PaymentSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [warning, setWarning] = useState('');

  const stores = useMemo(() => groupCheckoutItems(items), [items]);
  const subtotal = useMemo(() => checkoutSubtotal(stores), [stores]);
  const shippingTotal = useMemo(() => stores.reduce((sum, store) => sum + Number(shipping[store.cart_id]?.selectedRate?.price ?? 0), 0), [shipping, stores]);
  const feeTotal = useMemo(() => stores.reduce((sum, store) => sum + Number(fees[store.cart_id]?.fee_amount ?? 0), 0), [fees, stores]);
  const shippingPending = stores.some((store) => {
    const state = shipping[store.cart_id];
    if (!state || state.loading) return true;
    if (state.manualQuote) return false;
    return !state.services.some((rate) => rate.available !== false) || !state.selectedRate;
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!token) { router.replace('/login'); return; }
      try {
        const identityRedirect = await getIdentityRedirect(token, '/buyer/checkout');
        if (identityRedirect) { router.replace(identityRedirect as any); return; }
        const data = await loadCheckoutResources(token);
        const ids = String(params.itemIds ?? '').split(',').filter(Boolean);
        const selected = checkoutSelectedItems(data.cart.items ?? [], ids.length ? ids : undefined);
        setItems(selected);
        setAddresses(data.addresses);
        const address = data.addresses.find((entry) => entry.is_primary) ?? data.addresses[0];
        setSelectedAddressId(address?.id ?? '');
        const addressText = address ? [address.address_line, address.rt_rw, address.village, address.district, address.city, address.province, address.postal_code].filter(Boolean).join(', ') : '';
        const profile = (data.profile ?? {}) as Record<string, any>;
        const account = (data.account ?? {}) as Record<string, any>;
        setForm({ name: address?.recipient_name || profile.full_name || profile.nama || account.nama || account.name || '', phone: address?.phone || profile.phone || profile.no_hp || account.no_hp || account.phone || '', email: profile.email || account.email || '', address: addressText || profile.address || '', notes: address?.delivery_notes || '' });
        setPostalCode(String(address?.postal_code ?? ''));
        setMethods(data.paymentMethods); setBanks(data.bankAccounts);
        const defaultMethod = data.paymentMethods[0];
        setPaymentMethodId(defaultMethod?.id ?? '');
        setBankAccountId(isBankPayment(defaultMethod) ? data.bankAccounts[0]?.id ?? null : null);
      } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : 'Data checkout gagal dimuat.'); }
      finally { if (active) setLoading(false); }
    };
    void load();
    return () => { active = false; };
  }, [params.itemIds, token]);

  useEffect(() => {
    if (!token || !stores.length) { setShipping({}); return; }
    let active = true;
    if (!/^\d{5}$/.test(postalCode)) {
      setShipping(Object.fromEntries(stores.map((store) => [store.cart_id, { services: [], selectedRate: null, loading: false, configured: false, manualQuote: false, message: 'Alamat perlu kode pos 5 digit.' }])));
      return () => { active = false; };
    }
    setShipping(Object.fromEntries(stores.map((store) => [store.cart_id, { services: [], selectedRate: null, loading: true, configured: false, manualQuote: false, message: 'Mencari tarif pengiriman…' }])));
    void Promise.all(stores.map(async (store) => {
      try {
        const data = await fetchShippingRates(token, store, postalCode);
        const services = data.services ?? data.rates ?? [];
        const cheapest = services.filter((rate) => rate.available !== false).sort((a, b) => Number(a.price ?? Infinity) - Number(b.price ?? Infinity))[0] ?? null;
        return [store.cart_id, { services, selectedRate: cheapest, loading: false, configured: Boolean(data.configured), manualQuote: Boolean(data.manual_quote_required), message: data.message || '' }] as const;
      } catch (cause) { return [store.cart_id, { services: [], selectedRate: null, loading: false, configured: false, manualQuote: false, message: cause instanceof Error ? cause.message : 'Tarif gagal dimuat.' }] as const; }
    })).then((entries) => { if (active) setShipping(Object.fromEntries(entries)); });
    return () => { active = false; };
  }, [postalCode, stores, token]);

  useEffect(() => {
    if (!token || !stores.length) { setFees({}); return; }
    let active = true;
    void fetchMarketplaceFeeEstimates(token, stores).then((value) => { if (active) setFees(value); }).catch(() => { if (active) setFees({}); });
    return () => { active = false; };
  }, [stores, token]);

  useEffect(() => {
    if (!token || !session?.id || session.status !== 'PENDING') return;
    let active = true;
    const interval = setInterval(() => { void fetchPaymentSession(token, session.id).then((value) => { if (active) setSession(value); }).catch(() => undefined); }, 7000);
    return () => { active = false; clearInterval(interval); };
  }, [session?.id, session?.status, token]);

  const selectAddress = useCallback((id: string) => {
    const address = addresses.find((entry) => entry.id === id);
    if (!address) return;
    setSelectedAddressId(id);
    const addressText = [address.address_line, address.rt_rw, address.village, address.district, address.city, address.province, address.postal_code].filter(Boolean).join(', ');
    setForm((current) => ({ ...current, name: address.recipient_name || current.name, phone: address.phone || current.phone, address: addressText, notes: address.delivery_notes || '' }));
    setPostalCode(String(address.postal_code ?? ''));
  }, [addresses]);

  const selectPayment = useCallback((method: PaymentMethod) => {
    setPaymentMethodId(method.id);
    setBankAccountId(isBankPayment(method) ? banks[0]?.id ?? null : null);
  }, [banks]);

  const selectRate = (cartId: string, rate: ShippingRate) => setShipping((current) => ({ ...current, [cartId]: { ...current[cartId], selectedRate: rate } }));

  const submit = async () => {
    if (!token || submitting) return;
    setError('');
    if (!stores.length) { setError('Belum ada item untuk checkout.'); return; }
    if (form.name.trim().length < 2 || form.phone.trim().length < 6 || form.address.trim().length < 8 || !/^\d{5}$/.test(postalCode)) { setError('Lengkapi nama, nomor telepon, alamat, dan kode pos 5 digit.'); return; }
    if (shippingPending) { setError('Pilih layanan pengiriman untuk setiap toko.'); return; }
    const selectedMethod = methods.find((method) => method.id === paymentMethodId);
    if (!selectedMethod || (isBankPayment(selectedMethod) && !bankAccountId)) { setError('Pilih metode pembayaran dan rekening tujuan.'); return; }
    setSubmitting(true);
    try {
      const result = await submitCheckoutOrders(token, stores, form, postalCode, Object.fromEntries(stores.map((store) => [store.cart_id, shipping[store.cart_id]?.selectedRate ?? null])));
      const created = result.orders ?? [];
      if (!created.length) throw new Error(result.failures?.map((failure) => failure.message).join('; ') || 'Pesanan gagal dibuat.');
      setOrders(created); setWarning(result.failures?.length ? result.failures.map((failure) => failure.message).join('; ') : ''); setItems([]);
      try { setSession(await createPaymentSession(token, created.map((order) => order.id), paymentMethodId, bankAccountId)); }
      catch (cause) { setPaymentError(cause instanceof Error ? cause.message : 'Instruksi pembayaran gagal dibuat.'); }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Checkout gagal diproses.'); }
    finally { setSubmitting(false); }
  };

  const simulatePaid = async () => {
    if (!token || !session?.id) return;
    setBusy(true); setPaymentError('');
    try { await simulatePaidPayment(token, session.id); setSession((current) => current ? { ...current, status: 'PAID' } : current); }
    catch (cause) { setPaymentError(cause instanceof Error ? cause.message : 'Konfirmasi pembayaran gagal.'); }
    finally { setBusy(false); }
  };

  return { items, stores, addresses, selectedAddressId, form, setForm, postalCode, setPostalCode, methods, banks, paymentMethodId, bankAccountId, setBankAccountId, selectAddress, selectPayment, shipping, selectRate, fees, subtotal, shippingTotal, feeTotal, shippingPending, orders, session, loading, submitting, busy, error, paymentError, warning, submit, simulatePaid };
}
