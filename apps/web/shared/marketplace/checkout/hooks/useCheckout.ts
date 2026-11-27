//============================================================
//apps\web\shared\marketplace\checkout\hooks\useCheckout.ts
//============================================================

"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getIdentityRedirect } from "@/lib/auth/identity-readiness";
import type { CheckoutCartItem, CheckoutFeeEstimate, CheckoutFormValues, CheckoutLine, CheckoutOrder, CheckoutPaymentChoice, CheckoutPaymentSession, SavedAddress, ShippingRate, StoreShipping, SystemCheckoutBankAccount, SystemCheckoutPaymentMethod } from "../types/checkout.types";
import { CHECKOUT_SELECTION_KEY, getCheckoutWeight, groupCheckoutItems, groupCheckoutStores } from "../utils/checkout.utils";
import { createMarketplacePaymentSession, fetchMarketplacePaymentSession, fetchMarketplaceFeeEstimates, fetchShippingRates, loadCheckoutResources, simulateMarketplacePayment, submitStoreOrders, updateCartLine } from "../services/checkoutService";

const emptyShipping = (message: string): StoreShipping => ({ rates: [], services: [], selectedRate: null, loading: false, configured: false, manualQuote: false, autoSelected: false, message });

function readCheckoutSelection(): Set<string> | null {
  const raw = sessionStorage.getItem(CHECKOUT_SELECTION_KEY);
  if (!raw) return null;
  let selection: Array<{ cart_id: string; item_ids: string[] }>;
  try { selection = JSON.parse(raw); }
  catch { throw new Error("Pilihan checkout tidak terbaca. Kembali ke keranjang dan pilih item lagi."); }
  const ids = Array.isArray(selection) ? selection.flatMap((store) => Array.isArray(store.item_ids) ? store.item_ids : []) : [];
  if (!ids.length) throw new Error("Belum ada item yang dipilih. Kembali ke keranjang dan pilih produk untuk checkout.");
  return new Set(ids);
}

export function useCheckout() {
  const router = useRouter();
  const [items, setItems] = useState<CheckoutCartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [cartError, setCartError] = useState("");
  const [updatingItem, setUpdatingItem] = useState<string | null>(null);
  const [orders, setOrders] = useState<CheckoutOrder[]>([]);
  const [paymentSession, setPaymentSession] = useState<CheckoutPaymentSession | null>(null);
  const [paymentChoice, setPaymentChoice] = useState<CheckoutPaymentChoice>({ payment_method_id: "", cash_account_id: null });
  const [paymentMethods, setPaymentMethods] = useState<SystemCheckoutPaymentMethod[]>([]);
  const [bankAccounts, setBankAccounts] = useState<SystemCheckoutBankAccount[]>([]);
  const [paymentError, setPaymentError] = useState("");
  const [checkoutWarning, setCheckoutWarning] = useState("");
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [missingProfileFields, setMissingProfileFields] = useState<string[]>([]);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [form, setForm] = useState<CheckoutFormValues>({ name: "", phone: "", email: "", address: "", notes: "" });
  const [destinationPostalCode, setDestinationPostalCode] = useState("");
  const [shippingByStore, setShippingByStore] = useState<Record<string, StoreShipping>>({});
  const [feesByStore, setFeesByStore] = useState<Record<string, CheckoutFeeEstimate>>({});

  const groupedItems = useMemo(() => groupCheckoutItems(items), [items]);
  const storeGroups = useMemo(() => groupCheckoutStores(groupedItems), [groupedItems]);
  const subtotal = useMemo(() => groupedItems.reduce((sum, item) => sum + Number(item.subtotal || 0), 0), [groupedItems]);
  const weight = useMemo(() => getCheckoutWeight(groupedItems), [groupedItems]);
  const shippingTotal = useMemo(
    () => storeGroups.reduce((sum, store) => sum + Number(shippingByStore[store.cart_id]?.selectedRate?.price || 0), 0),
    [storeGroups, shippingByStore],
  );
  const marketplaceFeeTotal = useMemo(
    () => storeGroups.reduce((sum, store) => sum + Number(feesByStore[store.cart_id]?.fee_amount || 0), 0),
    [storeGroups, feesByStore],
  );
  const shippingSelectionPending = storeGroups.some((store) => {
    const shipping = shippingByStore[store.cart_id];
    if (!shipping || shipping.loading) return true;
    if (shipping.manualQuote) return false;
    const available = (shipping.services.length ? shipping.services : shipping.rates)
      .filter((rate) => rate.available !== false);
    return available.length === 0 || !shipping.selectedRate;
  });

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const identityRedirect = await getIdentityRedirect("/buyer/checkout");
        if (identityRedirect) {
          router.replace(identityRedirect);
          return;
        }
        const result = await loadCheckoutResources();
        if (cancelled) return;
        if (result.authFailed) {
          router.replace(`/login?next=${encodeURIComponent("/buyer/checkout")}`);
          return;
        }
        const selectedIds = readCheckoutSelection();
        const cartItems: CheckoutCartItem[] = result.cart.items ?? [];
        const selectedItems = selectedIds ? cartItems.filter((item) => selectedIds.has(item.id)) : cartItems;
        if (selectedIds && selectedItems.length !== selectedIds.size) {
          throw new Error("Pilihan produk berubah. Kembali ke keranjang dan pilih item lagi.");
        }

        const address = result.addresses.find((item) => item.is_primary) ?? result.addresses[0];
        setSavedAddresses(result.addresses);
        setSelectedAddressId(address?.id ?? "");
        setPaymentMethods(result.paymentMethods);
        setBankAccounts(result.bankAccounts);
        const initialMethod = result.paymentMethods[0];
        const initialMethodLabel = `${initialMethod?.type ?? ""} ${initialMethod?.code ?? ""} ${initialMethod?.name ?? ""}`;
        const isBankTransfer = !/QRIS|\bQR\b/i.test(initialMethodLabel) && /BANK|TRANSFER|VIRTUAL.?ACCOUNT|\bVA\b/i.test(initialMethodLabel);
        setPaymentChoice({ payment_method_id: initialMethod?.id ?? "", cash_account_id: isBankTransfer ? result.bankAccounts[0]?.id ?? null : null });
        const deliveryAddress = [
          address?.address_line || result.profile.address || "",
          address?.rt_rw,
          address?.village,
          address?.district,
          address?.city || result.profile.kabupaten_name,
          address?.province || result.profile.provinsi_name,
          address?.postal_code,
        ].filter(Boolean).join(", ");
        const recipientName = address?.recipient_name || result.profile.full_name || result.profile.nama || result.account.nama || result.account.name || "";
        const phone = address?.phone || result.profile.phone || result.profile.no_hp || result.account.no_hp || result.account.phone || "";
        const missing = [
          recipientName.trim().length < 2 ? "nama lengkap" : "",
          phone.trim().length < 6 ? "nomor telepon" : "",
          deliveryAddress.trim().length < 8 ? "alamat pengiriman" : "",
          !address?.provinsi_id || !address?.kabupaten_id || !address?.kecamatan_id || !address?.desa_id ? "detail wilayah alamat" : "",
          !/^\d{5}$/.test(String(address?.postal_code ?? "").trim()) ? "kode pos 5 digit" : "",
        ].filter(Boolean);

        setItems(selectedItems);
        setForm({
          name: recipientName,
          phone,
          email: result.profile.email || result.account.email || "",
          address: deliveryAddress,
          notes: address?.delivery_notes || "",
        });
        setDestinationPostalCode(address?.postal_code || "");
        setMissingProfileFields(missing);
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Data checkout gagal dimuat.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [router]);

  useEffect(() => {
    if (!storeGroups.length) {
      setShippingByStore({});
      return;
    }
    let cancelled = false;
    if (!/^\d{5}$/.test(destinationPostalCode)) {
      setShippingByStore(Object.fromEntries(storeGroups.map((store) => [
        store.cart_id,
        emptyShipping(destinationPostalCode ? "Masukkan kode pos tujuan 5 digit untuk melihat tarif." : "Alamat tujuan belum memiliki kode pos."),
      ])));
      return;
    }

    setShippingByStore((current) => Object.fromEntries(storeGroups.map((store) => [store.cart_id, {
      ...emptyShipping("Mencari tarif kurir..."),
      rates: current[store.cart_id]?.rates ?? [],
      services: current[store.cart_id]?.services ?? [],
      selectedRate: current[store.cart_id]?.selectedRate ?? null,
      autoSelected: current[store.cart_id]?.autoSelected ?? false,
      configured: current[store.cart_id]?.configured ?? false,
      manualQuote: current[store.cart_id]?.manualQuote ?? false,
      loading: true,
    }])));

    void Promise.all(storeGroups.map(async (store) => {
      try { return { store, shipping: await fetchShippingRates(store, destinationPostalCode) }; }
      catch (cause) { return { store, shipping: emptyShipping(cause instanceof Error ? cause.message : "Tarif pengiriman gagal dimuat.") }; }
    })).then((results) => {
      if (cancelled) return;
      setShippingByStore((current) => Object.fromEntries(results.map(({ store, shipping }) => {
        const previous = current[store.cart_id]?.selectedRate;
        const options = (shipping.services.length ? shipping.services : shipping.rates)
          .filter((rate) => rate.available !== false);
        const preserveManualChoice = Boolean(previous && !current[store.cart_id]?.autoSelected);
        const preservedRate = preserveManualChoice && previous
          ? options.find((rate) => rate.courier_code === previous.courier_code && rate.courier_service_code === previous.courier_service_code)
          : null;
        const selectedRate = preservedRate ?? [...options].sort((a, b) => Number(a.price ?? Infinity) - Number(b.price ?? Infinity))[0] ?? null;
        return [store.cart_id, {
          ...shipping,
          selectedRate,
          autoSelected: preservedRate ? current[store.cart_id]?.autoSelected ?? false : Boolean(selectedRate),
        }];
      })));
    });
    return () => { cancelled = true; };
  }, [destinationPostalCode, storeGroups]);

  useEffect(() => {
    if (!storeGroups.length) {
      setFeesByStore({});
      return;
    }
    let cancelled = false;
    setFeesByStore((current) => Object.fromEntries(storeGroups.map((store) => [store.cart_id, {
      fee_amount: current[store.cart_id]?.fee_amount ?? 0,
      enabled: current[store.cart_id]?.enabled ?? false,
      fee_payer: "SELLER" as const,
      loading: true,
    }])));
    void fetchMarketplaceFeeEstimates(storeGroups).then((estimates) => {
      if (!cancelled) setFeesByStore(estimates);
    }).catch(() => {
      if (!cancelled) setFeesByStore(Object.fromEntries(storeGroups.map((store) => [store.cart_id, {
        fee_amount: 0, enabled: false, fee_payer: "SELLER" as const, failed: true,
      }])));
    });
    return () => { cancelled = true; };
  }, [storeGroups]);

  const changeCartLine = useCallback(async (line: CheckoutLine, qty: number) => {
    setUpdatingItem(line.groupKey);
    setCartError("");
    const selectedIds = new Set(items.map((item) => item.id));
    try {
      if (qty < 1) line.ids.forEach((id) => selectedIds.delete(id));
      const cart = await updateCartLine(line.ids, qty);
      if (!cart) throw new Error("Server keranjang mengirim respons kosong. Muat ulang halaman lalu coba lagi.");
      setItems((cart.items ?? []).filter((item: CheckoutCartItem) => selectedIds.has(item.id)));
      window.dispatchEvent(new Event("cart:updated"));
    } catch (cause) {
      setCartError(cause instanceof Error ? cause.message : "Keranjang gagal diperbarui.");
    } finally { setUpdatingItem(null); }
  }, [items]);

  const setStoreRate = useCallback((cartId: string, selectedRate: ShippingRate) => {
    setShippingByStore((current) => ({ ...current, [cartId]: { ...current[cartId], selectedRate, autoSelected: false } }));
  }, []);

  const selectShippingAddress = useCallback((addressId: string) => {
    const address = savedAddresses.find((item) => item.id === addressId);
    if (!address) return;
    setSelectedAddressId(address.id);
    const deliveryAddress = [
      address.address_line,
      address.rt_rw,
      address.village,
      address.district,
      address.city,
      address.province,
      address.postal_code,
    ].filter(Boolean).join(", ");
    setForm((current) => ({
      ...current,
      name: address.recipient_name || current.name,
      phone: address.phone || current.phone,
      address: deliveryAddress,
      notes: address.delivery_notes || "",
    }));
    setDestinationPostalCode(address.postal_code || "");
    setMissingProfileFields([
      (address.recipient_name || form.name).trim().length < 2 ? "nama lengkap" : "",
      (address.phone || form.phone).trim().length < 6 ? "nomor telepon" : "",
      deliveryAddress.trim().length < 8 ? "alamat pengiriman" : "",
      !address.provinsi_id || !address.kabupaten_id || !address.kecamatan_id || !address.desa_id ? "detail wilayah alamat" : "",
      !/^\d{5}$/.test(String(address.postal_code ?? "").trim()) ? "kode pos 5 digit" : "",
    ].filter(Boolean));
  }, [form.name, form.phone, savedAddresses]);

  const submit = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (missingProfileFields.length) return;
    if (shippingSelectionPending) {
      setError("Pilih tarif pengiriman yang tersedia untuk setiap toko sebelum melanjutkan.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const result = await submitStoreOrders(storeGroups, form, destinationPostalCode, shippingByStore);
      const createdOrders = result.orders.map((order) => ({
        ...order,
        store_name: storeGroups.find((store) => store.cart_id === order.cart_id)?.name,
      }));
      if (!createdOrders.length) {
        throw new Error(result.failures.map((failure) => failure.message).join("; ") || "Pesanan gagal dibuat.");
      }
      setOrders(createdOrders);
      setItems([]);
      sessionStorage.removeItem(CHECKOUT_SELECTION_KEY);
      if (result.failures.length) setCheckoutWarning(`Sebagian toko gagal membuat pesanan: ${result.failures.map((failure) => failure.message).join("; ")}`);
      const readyForPayment = createdOrders.filter((order) => !["QUOTE_PENDING", "QUOTE_OFFERED"].includes(String(order.shipping_status ?? "").toUpperCase()));
      if (readyForPayment.length === createdOrders.length) {
        try {
          const session = await createMarketplacePaymentSession(createdOrders.map((order) => order.id), paymentChoice);
          setPaymentSession(session);
          setPaymentError("");
        } catch (cause) {
          setPaymentError(cause instanceof Error ? cause.message : "Sesi pembayaran gagal dibuat.");
        }
      } else {
        setPaymentSession(null);
        setPaymentError("");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pesanan gagal dibuat.");
    } finally { setSubmitting(false); }
  }, [destinationPostalCode, form, missingProfileFields.length, paymentChoice, shippingByStore, shippingSelectionPending, storeGroups]);

  const retryCreatePaymentSession = useCallback(async () => {
    if (!orders.length) return;
    setConfirmingPayment(true);
    setPaymentError("");
    try {
      setPaymentSession(await createMarketplacePaymentSession(orders.map((order) => order.id), paymentChoice));
    } catch (cause) {
      setPaymentError(cause instanceof Error ? cause.message : "Sesi pembayaran gagal dibuat.");
    } finally { setConfirmingPayment(false); }
  }, [orders, paymentChoice]);

  const confirmSimulatedPayment = useCallback(async () => {
    if (!paymentSession) return;
    setConfirmingPayment(true);
    setPaymentError("");
    try {
      await simulateMarketplacePayment(paymentSession.id);
      setPaymentSession((current) => current ? { ...current, status: "PAID" } : current);
    } catch (cause) {
      setPaymentError(cause instanceof Error ? cause.message : "Simulasi pembayaran gagal.");
    } finally { setConfirmingPayment(false); }
  }, [paymentSession]);

  const paymentSessionId = paymentSession?.id;
  const paymentSessionStatus = paymentSession?.status;
  useEffect(() => {
    if (!paymentSessionId || paymentSessionStatus !== "PENDING") return;
    let cancelled = false;
    const refresh = async () => {
      try {
        const latest = await fetchMarketplacePaymentSession(paymentSessionId);
        if (!cancelled) setPaymentSession(latest);
      } catch {
        // Keep the current instructions visible if a status refresh briefly fails.
      }
    };
    const interval = window.setInterval(() => void refresh(), 5000);
    return () => { cancelled = true; window.clearInterval(interval); };
  }, [paymentSessionId, paymentSessionStatus]);
  return {
    items, groupedItems, storeGroups, loading, submitting, error, cartError, updatingItem, orders,
    paymentSession, paymentChoice, setPaymentChoice, paymentMethods, bankAccounts, paymentError, checkoutWarning, confirmingPayment,
    missingProfileFields, form, setForm, destinationPostalCode, savedAddresses, selectedAddressId, selectShippingAddress, shippingByStore, subtotal,
    actualShippingWeightKg: weight.actualKg, billableShippingWeightKg: weight.billableKg,
    missingProductWeight: weight.hasMissingWeight, hasAssembled: weight.hasAssembled,
    shippingTotal, shippingSelectionPending, feesByStore, marketplaceFeeTotal, changeCartLine, setStoreRate,
    submit, retryCreatePaymentSession, confirmSimulatedPayment,
  };
}

