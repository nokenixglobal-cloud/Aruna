//===============================================================
//apps\web\app\profile\(akun-saya)\orders\hooks\useBuyerOrders.ts
//===============================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isBankPaymentMethod, type MarketplaceBankAccount, type MarketplacePaymentChoice, type MarketplacePaymentMethod } from "@/shared/marketplace/payment";
import { createOrderPaymentSession, getOrderPaymentSession, loadOrderPaymentOptions, ORDERS_API } from "../services/order-payment.service";
import type { CustomerOrder } from "../types/customer-order.types";
import type { OrderPaymentSession } from "../types/order-payment.types";
import { isPaymentPending } from "../utils/order-status";

const API = ORDERS_API;

export function useBuyerOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentSession, setPaymentSession] = useState<OrderPaymentSession | null>(null);
  const [paymentLoading, setPaymentLoading] = useState("");
  const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});
  const [confirmDeliveryId, setConfirmDeliveryId] = useState("");
  const [deliverySaving, setDeliverySaving] = useState(false);
  const [deliveryError, setDeliveryError] = useState("");
  const [quoteAcceptingId, setQuoteAcceptingId] = useState("");
  const [quoteAcceptError, setQuoteAcceptError] = useState("");
  const [cancelOrderId, setCancelOrderId] = useState("");
  const [cancelSaving, setCancelSaving] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [paymentMethods, setPaymentMethods] = useState<MarketplacePaymentMethod[]>([]);
  const [paymentBanks, setPaymentBanks] = useState<MarketplaceBankAccount[]>([]);
  const [paymentChoices, setPaymentChoices] = useState<Record<string, MarketplacePaymentChoice>>({});
  const [paymentOptionsLoading, setPaymentOptionsLoading] = useState(true);
  const [paymentOptionsError, setPaymentOptionsError] = useState("");
  const [sessionLookup, setSessionLookup] = useState<Record<string, { loading: boolean; error?: string; session?: OrderPaymentSession | null }>>({});

  const refreshPaymentOptions = useCallback(async () => {
    setPaymentOptionsLoading(true);
    setPaymentOptionsError("");
    try {
      const options = await loadOrderPaymentOptions();
      setPaymentMethods(options.methods);
      setPaymentBanks(options.accounts);
    } catch (cause) {
      setPaymentOptionsError(cause instanceof Error ? cause.message : "Metode pembayaran gagal dimuat.");
    } finally { setPaymentOptionsLoading(false); }
  }, []);

  useEffect(() => { void refreshPaymentOptions(); }, [refreshPaymentOptions]);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");
      const response = await fetch(`${API}/cart/orders`, {
        credentials: "include",
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (response.status === 401 || response.status === 403) {
        router.replace(`/login?next=${encodeURIComponent("/profile/orders")}`);
        return;
      }
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || "Riwayat pesanan gagal dimuat.");
      setOrders(Array.isArray(data) ? data : []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Riwayat pesanan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const openPaymentSession = async (orderId: string) => {
    setPaymentLoading(orderId);
    setPaymentErrors((current) => ({ ...current, [orderId]: "" }));
    setPaymentSession(null);
    try {
      const choice = paymentChoices[orderId];
      const hadActiveSession = sessionLookup[orderId]?.session?.status === "PENDING";
      const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");
      const data = await getOrderPaymentSession(orderId, token);
      if (data) {
        setPaymentSession(data);
        setSessionLookup((current) => ({ ...current, [orderId]: { loading: false, session: data } }));
      } else {
        if (hadActiveSession) {
          setSessionLookup((current) => ({ ...current, [orderId]: { loading: false, session: null } }));
          throw new Error("Instruksi sebelumnya sudah tidak aktif. Pilih metode pembayaran lalu buat instruksi baru.");
        }
        if (!choice?.payment_method_id) throw new Error("Pilih metode pembayaran terlebih dahulu.");
        const method = paymentMethods.find((item) => item.id === choice.payment_method_id);
        if (!method) throw new Error("Metode pembayaran tidak tersedia. Muat ulang halaman lalu pilih metode lain.");
        const requiresBank = isBankPaymentMethod(method);
        if (requiresBank && !choice.cash_account_id) throw new Error("Pilih rekening tujuan untuk Virtual Account terlebih dahulu.");
        const created = await createOrderPaymentSession(orderId, {
          payment_method_id: choice.payment_method_id,
          cash_account_id: requiresBank ? choice.cash_account_id : null,
        }, token);
        setPaymentSession(created);
        setSessionLookup((current) => ({ ...current, [orderId]: { loading: false, session: created } }));
      }
    } catch (cause) {
      setPaymentErrors((current) => ({ ...current, [orderId]: cause instanceof Error ? cause.message : "Instruksi pembayaran gagal dimuat." }));
    } finally {
      setPaymentLoading("");
    }
  };

  useEffect(() => {
    if (!orders.length) return;
    setPaymentChoices((current) => {
      const next = { ...current };
      const firstMethod = paymentMethods[0];
      const defaultChoice: MarketplacePaymentChoice = {
        payment_method_id: firstMethod?.id ?? "",
        cash_account_id: firstMethod && isBankPaymentMethod(firstMethod) ? paymentBanks[0]?.id ?? null : null,
      };
      for (const order of orders) {
        if (isPaymentPending(order.payment_status) && !next[order.id]?.payment_method_id) next[order.id] = defaultChoice;
      }
      return next;
    });
  }, [orders, paymentMethods, paymentBanks]);

  useEffect(() => {
    const unpaidOrders = orders.filter((order) => isPaymentPending(order.payment_status)
      && !["QUOTE_PENDING", "QUOTE_OFFERED"].includes(String(order.shipping_status || "").toUpperCase()));
    if (!unpaidOrders.length) return;
    const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");
    let cancelled = false;
    setSessionLookup((current) => {
      const next = { ...current };
      unpaidOrders.forEach((order) => { next[order.id] = { loading: true }; });
      return next;
    });
    void Promise.all(unpaidOrders.map(async (order) => {
      try {
        const session = await getOrderPaymentSession(order.id, token);
        return { id: order.id, session };
      } catch (cause) {
        return { id: order.id, error: cause instanceof Error ? cause.message : "Sesi pembayaran gagal diperiksa." };
      }
    })).then((results) => {
      if (cancelled) return;
      setSessionLookup((current) => {
        const next = { ...current };
        results.forEach((result) => {
          next[result.id] = "error" in result
            ? { loading: false, error: result.error }
            : { loading: false, session: result.session };
        });
        return next;
      });
    });
    return () => { cancelled = true; };
  }, [orders]);

  const confirmDelivery = async () => {
    if (!confirmDeliveryId) return;
    setDeliverySaving(true);
    setDeliveryError("");
    try {
      const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");
      const response = await fetch(`${API}/cart/orders/${encodeURIComponent(confirmDeliveryId)}/confirm-delivery`, {
        method: "POST",
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || "Konfirmasi penerimaan gagal disimpan.");
      setConfirmDeliveryId("");
      await loadOrders();
    } catch (cause) {
      setDeliveryError(cause instanceof Error ? cause.message : "Konfirmasi penerimaan gagal disimpan.");
    } finally {
      setDeliverySaving(false);
    }
  };

  const acceptShippingQuote = async (orderId: string) => {
    setQuoteAcceptingId(orderId);
    setQuoteAcceptError("");
    try {
      const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");
      const response = await fetch(`${API}/cart/orders/${encodeURIComponent(orderId)}/shipping-quote/accept`, {
        method: "POST", credentials: "include", headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || "Persetujuan ongkir gagal disimpan.");
      await loadOrders();
    } catch (cause) {
      setQuoteAcceptError(cause instanceof Error ? cause.message : "Persetujuan ongkir gagal disimpan.");
    } finally { setQuoteAcceptingId(""); }
  };

  const cancelMarketplaceOrder = async () => {
    if (!cancelOrderId) return;
    setCancelSaving(true);
    setCancelError("");
    try {
      const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");
      const response = await fetch(`${API}/cart/orders/${encodeURIComponent(cancelOrderId)}/cancel`, {
        method: "POST",
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || "Pesanan gagal dibatalkan.");
      setCancelOrderId("");
      await loadOrders();
    } catch (cause) {
      setCancelError(cause instanceof Error ? cause.message : "Pesanan gagal dibatalkan.");
    } finally { setCancelSaving(false); }
  };
  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    const refreshWhenFocused = () => { void loadOrders(); };
    window.addEventListener("focus", refreshWhenFocused);
    return () => window.removeEventListener("focus", refreshWhenFocused);
  }, [loadOrders]);

  return {
    orders, loading, error, loadOrders,
    paymentSession, setPaymentSession, paymentLoading, paymentErrors,
    confirmDeliveryId, setConfirmDeliveryId, deliverySaving, deliveryError, setDeliveryError,
    quoteAcceptingId, quoteAcceptError, cancelOrderId, setCancelOrderId, cancelSaving, cancelError, setCancelError,
    paymentMethods, paymentBanks, paymentChoices, setPaymentChoices,
    paymentOptionsLoading, paymentOptionsError, sessionLookup,
    refreshPaymentOptions, openPaymentSession, confirmDelivery, acceptShippingQuote, cancelMarketplaceOrder,
  };
}
