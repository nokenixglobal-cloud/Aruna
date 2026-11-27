//=============================================================================
//apps\web\shared\base-features\rfq-center\negosiasi\hooks\useRFQNegotiation.ts
//=============================================================================

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQNegotiationContext, RFQNegotiationDraft, RFQNegotiationRound } from "../types/rfq-negotiation.types";
import { acceptRFQNegotiationRound, getRFQNegotiation, startRFQNegotiationChat, submitRFQNegotiationRound } from "../services/rfq-negotiation.service";
import { calculateNegotiationAmounts, parseNegotiationPrice } from "../utils/rfq-negotiation.utils";

const emptyDraft: RFQNegotiationDraft = { prices: {}, durationDays: "", validUntil: "", ppnRate: "", message: "" };
const errorMessage = (error: any) => {
  const message = error?.response?.data?.message ?? error?.message;
  return Array.isArray(message) ? message.join(" ") : message ?? "Terjadi kesalahan. Coba lagi.";
};

export function useRFQNegotiation(mode: RFQMode, rfqId: string, offerId: string) {
  const [data, setData] = useState<RFQNegotiationContext | null>(null);
  const [draft, setDraft] = useState<RFQNegotiationDraft>(emptyDraft);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [startingChat, setStartingChat] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async (isCancelled?: () => boolean) => {
    setLoading(true);
    try {
      const result = await getRFQNegotiation(rfqId, offerId);
      if (isCancelled?.()) return;
      setData(result);
      const latestRound = result.rounds?.[0] as RFQNegotiationRound | undefined;
      const latestPrices = new Map((latestRound?.items ?? []).map((item) => [String(item.rfq_item_id), String(Math.round(Number(item.unit_price) || 0))]));
      setDraft({
        prices: Object.fromEntries(result.items.map((item) => [String(item.id), latestPrices.get(String(item.id)) ?? String(Math.round(Number(result.offer.items.find((quoted) => quoted.rfq_item_id === item.id)?.unit_price) || 0))])),
        durationDays: String(latestRound?.duration_days ?? result.offer.duration_days ?? ""),
        validUntil: String(latestRound?.valid_until ?? result.offer.valid_until ?? "").slice(0, 10),
        ppnRate: String(latestRound?.ppn_rate ?? result.offer.ppn_rate ?? "0"),
        message: "",
      });
      setError("");
    } catch (cause: any) {
      if (!isCancelled?.()) setError(errorMessage(cause));
    } finally {
      if (!isCancelled?.()) setLoading(false);
    }
  }, [rfqId, offerId]);

  useEffect(() => {
    let cancelled = false;
    if (!rfqId || !offerId) { setLoading(false); setError("Pilih RFQ dan penawaran terlebih dahulu."); return; }
    void load(() => cancelled);
    return () => { cancelled = true; };
  }, [load, rfqId, offerId]);

  const updateDraft = useCallback(<K extends keyof RFQNegotiationDraft>(key: K, value: RFQNegotiationDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setError(""); setSuccess("");
  }, []);

  const updatePrice = useCallback((itemId: string, value: string) => {
    setDraft((current) => ({ ...current, prices: { ...current.prices, [itemId]: value } }));
    setError(""); setSuccess("");
  }, []);

  const totals = useMemo(() => {
    const total = (data?.items ?? []).reduce((sum, item) => sum + Number(item.quantity || 0) * parseNegotiationPrice(draft.prices[String(item.id)]), 0);
    return { total, ...calculateNegotiationAmounts(total, Number(draft.ppnRate.replace(",", ".")) || 0) };
  }, [data, draft.ppnRate, draft.prices]);

  const submit = useCallback(async () => {
    if (!data) return false;
    setError(""); setSuccess("");
    const duration = Number(draft.durationDays.replace(/\D/g, ""));
    const rate = Number(draft.ppnRate.replace(",", ".")) || 0;
    if (data.items.some((item) => parseNegotiationPrice(draft.prices[String(item.id)]) <= 0)) { setError("Isi harga negosiasi untuk setiap item."); return false; }
    if (!Number.isInteger(duration) || duration < 1) { setError("Jangka waktu negosiasi minimal 1 hari."); return false; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.validUntil) || draft.validUntil < new Date().toISOString().slice(0, 10)) { setError("Pilih masa berlaku hari ini atau setelahnya."); return false; }
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) { setError("PPN harus di antara 0% dan 100%."); return false; }
    if (draft.message.trim().length < 5) { setError("Catatan negosiasi minimal 5 karakter."); return false; }
    setSaving(true);
    try {
      await submitRFQNegotiationRound(rfqId, offerId, {
        items: data.items.map((item) => ({ rfq_item_id: item.id, unit_price: parseNegotiationPrice(draft.prices[String(item.id)]) })),
        duration_days: duration, valid_until: draft.validUntil, ppn_rate: rate, message: draft.message.trim(),
      });
      setSuccess("Revisi penawaran berhasil dikirim dan tersimpan sebagai putaran baru.");
      setDraft((current) => ({ ...current, message: "" }));
      await load();
      return true;
    } catch (cause: any) { setError(errorMessage(cause)); return false; }
    finally { setSaving(false); }
  }, [data, draft, load, offerId, rfqId]);

  const openChat = useCallback(async () => {
    setError(""); setStartingChat(true);
    try {
      const result = await startRFQNegotiationChat(rfqId, offerId);
      setData((current) => current ? { ...current, conversation_id: result.conversation_id } : current);
      return result.chat_url;
    } catch (cause: any) { setError(errorMessage(cause)); return null; }
    finally { setStartingChat(false); }
  }, [offerId, rfqId]);

  const accept = useCallback(async () => {
    if (!data) return false;
    setError(""); setSuccess(""); setAccepting(true);
    try {
      await acceptRFQNegotiationRound(rfqId, offerId);
      setSuccess("Kesepakatan berhasil disetujui. Nilai ini menjadi dasar final negosiasi.");
      await load();
      return true;
    } catch (cause: any) {
      setError(errorMessage(cause));
      return false;
    } finally {
      setAccepting(false);
    }
  }, [data, load, offerId, rfqId]);

  return { data, draft, updateDraft, updatePrice, totals, loading, saving, accepting, startingChat, error, success, submit, accept, openChat, reload: load };
}
