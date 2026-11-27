import { useCallback, useEffect, useState } from 'react';
import type { PaymentMethodDraft, PaymentMethodRecord, PaymentMethodScope, PaymentMethodTypeOption } from '../types/payment-method.types';
import { getPaymentMethods, getPaymentMethodTypes, performPaymentMethodAction, savePaymentMethod } from '../services/payment-method.service';

export function usePaymentMethods(token: string | null | undefined, scope: PaymentMethodScope) {
  const [records, setRecords] = useState<PaymentMethodRecord[]>([]); const [typeOptions, setTypeOptions] = useState<PaymentMethodTypeOption[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [saving, setSaving] = useState(false); const [busyId, setBusyId] = useState(''); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { const [methods, types] = await Promise.all([getPaymentMethods(token, scope), getPaymentMethodTypes(token)]); setRecords(methods); setTypeOptions(types); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Metode pembayaran gagal dimuat.'); } finally { setLoading(false); setRefreshing(false); } }, [scope.contextUuid, token]);
  useEffect(() => { void reload(); }, [reload]);
  const save = async (draft: PaymentMethodDraft, record?: PaymentMethodRecord | null) => { if (!token) throw new Error('Sesi masuk tidak ditemukan.'); setSaving(true); setError(''); try { await savePaymentMethod(token, draft, record); await reload(true); } finally { setSaving(false); } };
  const action = async (record: PaymentMethodRecord, action: 'toggle' | 'delete') => { if (!token) throw new Error('Sesi masuk tidak ditemukan.'); setBusyId(record.id); setError(''); try { await performPaymentMethodAction(token, record, action); await reload(true); } finally { setBusyId(''); } };
  return { records, typeOptions, loading, refreshing, saving, busyId, error, reload, save, action };
}
