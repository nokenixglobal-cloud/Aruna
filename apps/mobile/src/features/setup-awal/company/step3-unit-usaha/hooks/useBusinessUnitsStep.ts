//==================================================================================
//apps\mobile\src\features\setup-awal\company\step3-unit-usaha\hooks\useBusinessUnitsStep.ts
//==================================================================================

import { useEffect, useMemo, useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { getOnboardingDraft, persistOnboardingDraft } from '../../../shared/services/onboarding-draft.service';
import { createEmptyBusinessUnit, type OnboardingDraft } from '../../../shared/types/setup.types';
import { fetchBusinessFields } from '../../step2-bidang-usaha/services/business-field.service';
import { hasCompleteBusinessUnits, hasDuplicateBusinessUnitNames } from '../services/business-unit.service';
import type { BusinessUnitField } from '../types/business-unit.types';

export function useBusinessUnitsStep() {
  const { token } = useAuth();
  const [draft, setDraft] = useState<OnboardingDraft>({});
  const [fields, setFields] = useState<BusinessUnitField[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getOnboardingDraft(), fetchBusinessFields()])
      .then(([saved, availableFields]) => {
        if (!active) return;
        const selected = saved.step2_bidang_usaha || [];
        const units = { ...(saved.step3_units || {}) };
        selected.forEach((id) => { if (!units[id]?.length) units[id] = [createEmptyBusinessUnit()]; });
        setDraft({ ...saved, step3_units: units });
        setFields(availableFields);
      })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Unit usaha belum dapat dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const sections = useMemo(() => (draft.step2_bidang_usaha || []).map((id) => ({
    id,
    name: fields.find((field) => String(field.id) === id)?.nama || fields.find((field) => String(field.id) === id)?.name || 'Bidang usaha',
    units: draft.step3_units?.[id] || [createEmptyBusinessUnit()],
  })), [draft.step2_bidang_usaha, draft.step3_units, fields]);

  const updateDraft = async (next: OnboardingDraft) => { setDraft(next); await persistOnboardingDraft(next); };
  const updateUnit = (businessId: string, unitIndex: number, key: 'nama_unit' | 'alamat_unit', value: string) => {
    const current = draft.step3_units?.[businessId] || [createEmptyBusinessUnit()];
    const units = [...current];
    units[unitIndex] = { ...units[unitIndex], [key]: value };
    void updateDraft({ ...draft, step3_units: { ...draft.step3_units, [businessId]: units } })
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Perubahan unit usaha gagal disimpan.'));
  };
  const addUnit = (businessId: string) => {
    const units = [...(draft.step3_units?.[businessId] || []), createEmptyBusinessUnit()];
    void updateDraft({ ...draft, step3_units: { ...draft.step3_units, [businessId]: units } })
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Unit usaha gagal ditambahkan.'));
  };

  const continueStep = async () => {
    setError('');
    if (!token) { router.replace('/login'); return; }
    if (hasDuplicateBusinessUnitNames(draft)) { setError('Nama unit usaha dalam bidang yang sama harus berbeda.'); return; }
    if (!hasCompleteBusinessUnits(draft)) { setError('Isi nama dan alamat minimal satu unit untuk setiap bidang usaha.'); return; }
    setBusy(true);
    try { await updateDraft(draft); router.push('/setup-awal/step4-addon'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Data unit usaha gagal disimpan.'); }
    finally { setBusy(false); }
  };

  return { sections, loading, busy, error, canContinue: hasCompleteBusinessUnits(draft), updateUnit, addUnit, continueStep, goBack: () => router.replace('/setup-awal/step2-bidang-usaha') };
}


