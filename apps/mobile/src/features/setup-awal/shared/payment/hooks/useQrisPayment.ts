//=========================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\hooks\useQrisPayment.ts
//=========================================================================

import { useCallback, useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { checkQrisPayment, confirmQrisPayment, createQrisPayment, getPaymentCompletionPath } from '../services/payment.service';

export function useQrisPayment() {
  const { token } = useAuth();
  const { total: rawTotal } = useLocalSearchParams<{ total?: string }>();
  const total = Number(rawTotal || 0);
  const [image, setImage] = useState('');
  const [invoiceId, setInvoiceId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    if (!token || total <= 0) { setError('Nominal pembayaran tidak ditemukan.'); setLoading(false); return; }
    setLoading(true); setError('');
    try { const result = await createQrisPayment(token, total); if (!result.qris_url) throw new Error('QRIS tidak tersedia.'); setImage(result.qris_url); setInvoiceId(String(result.invoice_id || '')); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal membuat QRIS.'); }
    finally { setLoading(false); }
  }, [token, total]);

  const check = useCallback(async () => {
    if (!token || checking) return;
    setChecking(true);
    try { const status = await checkQrisPayment(token, invoiceId); if (status.paid) router.replace(await getPaymentCompletionPath() as any); }
    catch { /* Payment status can be temporarily unavailable. */ }
    finally { setChecking(false); }
  }, [token, checking, invoiceId]);

  const confirm = async () => {
    if (!token) return;
    setConfirming(true); setError('');
    try { await confirmQrisPayment(token, invoiceId); router.replace(await getPaymentCompletionPath() as any); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Konfirmasi pembayaran gagal.'); }
    finally { setConfirming(false); }
  };

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const timer = setInterval(() => void check(), 10000); return () => clearInterval(timer); }, [check]);
  return { total, image, error, loading, checking, confirming, load, confirm, goBack: () => router.back() };
}

