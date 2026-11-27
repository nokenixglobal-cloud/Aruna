//=========================================================================================
//apps\mobile\src\features\tenant-unit\configuration\cash-accounts\hooks\useCashAccounts.ts
//=========================================================================================
import { useCallback, useEffect, useState } from 'react';
import type { CashAccountDraft, CashAccountRecord } from '../types/cash-account.types';
import { deleteCashAccount, getCashAccounts, saveCashAccount, toggleCashAccount, uploadCashAccountLogo } from '../services/cash-account.service';

export function useCashAccounts(token: string | null | undefined, tenantId: string) {
  const [accounts, setAccounts] = useState<CashAccountRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const reload = useCallback(async (refresh = false) => {
    if (!token) return;
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try { setAccounts(await getCashAccounts(token, tenantId)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Akun kas gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [tenantId, token]);

  useEffect(() => { void reload(); }, [reload]);

  const save = async (draft: CashAccountDraft, existing?: CashAccountRecord | null) => {
    if (!token) return;
    if (!draft.accountName.trim()) throw new Error('Nama akun wajib diisi.');
    setSaving(true);
    try { await saveCashAccount(token, draft, existing); await reload(true); }
    finally { setSaving(false); }
  };

  const remove = async (record: CashAccountRecord) => {
    if (!token) return;
    setBusyId(record.id);
    try { await deleteCashAccount(token, record); await reload(true); }
    finally { setBusyId(''); }
  };

  const toggle = async (record: CashAccountRecord) => {
    if (!token) return;
    setBusyId(record.id);
    try { await toggleCashAccount(token, record); await reload(true); }
    finally { setBusyId(''); }
  };

  const uploadLogo = async (file: { uri: string; name: string; mimeType?: string | null }) => {
    if (!token) throw new Error('Sesi masuk tidak ditemukan.');
    setUploadingLogo(true);
    try { return await uploadCashAccountLogo(token, file); }
    finally { setUploadingLogo(false); }
  };

  return { accounts, loading, refreshing, saving, uploadingLogo, busyId, error, reload, save, remove, toggle, uploadLogo };
}
