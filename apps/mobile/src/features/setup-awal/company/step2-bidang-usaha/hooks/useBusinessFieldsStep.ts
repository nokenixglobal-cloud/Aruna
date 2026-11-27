//=====================================================================================
//apps\mobile\src\features\setup-awal\company\step2-bidang-usaha\hooks\useBusinessFieldsStep.ts
//=====================================================================================

import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { getOnboardingDraft, persistOnboardingDraft } from '../../../shared/services/onboarding-draft.service';
import { createEmptyBusinessUnit, type OnboardingDraft } from '../../../shared/types/setup.types';
import { fetchBusinessFields } from '../services/business-field.service';
import type { BusinessFieldOption } from '../types/business-field.types';

export function useBusinessFieldsStep() {
  const { token } = useAuth();
  const [draft, setDraft] = useState<OnboardingDraft>({});
  const [fields, setFields] = useState<BusinessFieldOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const selected = draft.step2_bidang_usaha || [];

  useEffect(() => {
    let active = true;
    Promise.all([getOnboardingDraft(), fetchBusinessFields()])
      .then(([saved, availableFields]) => { if (active) { setDraft(saved); setFields(availableFields); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Bidang usaha belum dapat dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const save = async (next: OnboardingDraft) => {
    setDraft(next);
    await persistOnboardingDraft(next);
  };

  const toggleField = (rawId: string | number) => {
    const id = String(rawId);
    const nextSelected = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
    const units = { ...(draft.step3_units || {}) };
    if (nextSelected.includes(id) && !units[id]) units[id] = [createEmptyBusinessUnit()];
    setError('');
    void save({ ...draft, step2_bidang_usaha: nextSelected, step3_units: units }).catch((cause) => setError(cause instanceof Error ? cause.message : 'Bidang usaha gagal disimpan.'));
  };

  const continueStep = async () => {
    setError('');
    if (!token) { router.replace('/login'); return; }
    if (!selected.length) { setError('Pilih minimal satu bidang usaha.'); return; }
    setBusy(true);
    try { await save({ ...draft, step2_bidang_usaha: selected }); router.push('/setup-awal/step3-unit-usaha'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Bidang usaha gagal disimpan.'); }
    finally { setBusy(false); }
  };

  return { fields, selected, loading, busy, error, toggleField, continueStep, goBack: () => router.replace('/setup-awal/step1-company') };
}


