//===================================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\hooks\useVirtualAccountPayment.ts
//===================================================================================

import { useCallback, useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { checkVirtualAccountPayment, fetchVirtualAccount, getPaymentCompletionPath } from '../services/payment.service';

export function useVirtualAccountPayment() {
  const { token } = useAuth();
  const { total: rawTotal, bank, accountId, bankName } = useLocalSearchParams<{ total?: string; bank?: string; accountId?: string; bankName?: string }>();
  const requestedTotal = Number(rawTotal || 0);
  const [number, setNumber] = useState('');
  const [amount, setAmount] = useState(requestedTotal);
  const [invoiceId, setInvoiceId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const load = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const result = await fetchVirtualAccount(token, bank, accountId);
      setNumber(result.vaNumber || '');
      setInvoiceId(String(result.invoice_id || ''));
      if (!requestedTotal) setAmount(Number(result.total || 0));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Nomor virtual account belum dapat dimuat.'); }
    finally { setLoading(false); }
  }, [token, requestedTotal, bank, accountId]);

  const check = useCallback(async () => {
    if (!token || checking) return;
    setChecking(true);
    try { const result = await checkVirtualAccountPayment(token, invoiceId); if (result.paid) router.replace(await getPaymentCompletionPath() as any); }
    catch { /* Retry on the next interval. */ }
    finally { setChecking(false); }
  }, [token, checking, invoiceId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const timer = setInterval(() => void check(), 10000); return () => clearInterval(timer); }, [check]);
  return { number, amount, bankName, error, loading, checking, load, goBack: () => router.back() };
}

