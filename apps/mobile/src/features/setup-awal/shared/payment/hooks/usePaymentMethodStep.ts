//===============================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\hooks\usePaymentMethodStep.ts
//===============================================================================

import { useEffect, useMemo, useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest } from '@/lib/api';
import { getOnboardingDraft } from '../../services/onboarding-draft.service';
import type { OnboardingDraft } from '../../types/setup.types';
import { fetchPublicPaymentOptions, isTenantSetupDraft, submitCompanySetup, submitTenantSetup } from '../services/payment.service';
import type { PaymentOption } from '../types/payment.types';

export function usePaymentMethodStep() {
  const { token } = useAuth();
  const [draft, setDraft] = useState<OnboardingDraft | null>(null);
  const [accounts, setAccounts] = useState<PaymentOption[]>([]);
  const [methods, setMethods] = useState<PaymentOption[]>([]);
  const [method, setMethod] = useState('');
  const [bank, setBank] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const total = useMemo(() => Number(draft?.step4_pricing?.total || 0), [draft]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!token) { router.replace('/login'); return; }
      const [saved, options] = await Promise.all([getOnboardingDraft(), fetchPublicPaymentOptions()]);
      if (!active) return;
      if (!isTenantSetupDraft(saved)) {
        const review = await apiRequest<any>('/system/setup-awal/review-status', token);
        if (!active) return;
        if (review?.review_status === 'onboarding_waiting') { router.replace('/setup-awal/waiting-approval' as any); return; }
        if (review?.review_status !== 'verification_approved') {
          router.replace((review?.review_status === 'verification_pending'
            ? '/setup-awal/verification-menunggu'
            : '/setup-awal/dokumen-penanggung-jawab?mode=company&next=%2Fsetup-awal%2Fverification-menunggu') as any);
          return;
        }
      }
      setDraft(saved);
      setAccounts(options.accounts);
      setMethods(options.methods);
    };
    load()
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Metode pembayaran belum dapat dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  const selectMethod = (value: string) => { setMethod(value); if (value !== 'BANK_TRANSFER') setBank(''); };
  const continueStep = async () => {
    setError('');
    if (!token) { router.replace('/login'); return; }
    const isTenant = isTenantSetupDraft(draft);
    if (isTenant ? !draft?.tenant_application : (!draft?.step1_company || !draft.step3_units || !draft.step4_pricing)) {
      setError(isTenant ? 'Lengkapi data toko dan dokumen penanggung jawab terlebih dahulu.' : 'Lengkapi langkah setup perusahaan terlebih dahulu.');
      return;
    }
    if (!method) { setError('Pilih metode pembayaran.'); return; }
    if (method === 'BANK_TRANSFER' && !bank) { setError('Pilih rekening tujuan transfer.'); return; }
    setBusy(true);
    try {
      if (isTenant) await submitTenantSetup(token, draft.tenant_application);
      else await submitCompanySetup(token, draft, method, bank);
      const selectedBank = accounts.find((item) => item.id === bank);
      if (method === 'QRIS') router.push({ pathname: '/setup-awal/step5-payment/qris', params: { total: String(total) } });
      else router.push({ pathname: '/setup-awal/step5-payment/va', params: { bank: selectedBank?.accountCode || selectedBank?.account_code || '', accountId: selectedBank?.id || '', total: String(total), bankName: selectedBank?.bankName || selectedBank?.bank_name || '' } });
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Pengajuan belum dapat disiapkan untuk pembayaran.'); }
    finally { setBusy(false); }
  };

  return { accounts, methods, method, bank, total, isTenant: isTenantSetupDraft(draft), loading, busy, error, selectMethod, setBank, continueStep, goBack: () => router.back() };
}


