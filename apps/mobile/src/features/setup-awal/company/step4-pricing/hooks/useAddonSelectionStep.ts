import { useEffect, useMemo, useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { getOnboardingDraft, persistOnboardingDraft } from '../../../shared/services/onboarding-draft.service';
import type { OnboardingDraft } from '../../../shared/types/setup.types';
import { buildAddonOptions, fetchActiveAddonModules, restoreSelectedAddonIds } from '../services/addon-module.service';
import type { AddonModuleRecord } from '../types/addon-module.types';

export function useAddonSelectionStep() {
  const { token } = useAuth();
  const [draft, setDraft] = useState<OnboardingDraft>({});
  const [records, setRecords] = useState<AddonModuleRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getOnboardingDraft(), fetchActiveAddonModules()])
      .then(([saved, modules]) => {
        if (!active) return;
        setDraft(saved);
        setRecords(modules);
        setSelectedIds(restoreSelectedAddonIds(saved));
      })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Daftar add-on belum dapat dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const options = useMemo(() => buildAddonOptions(records, selectedIds), [records, selectedIds]);
  const hasApprovalAddon = records.some((item) => String(item.module_kode || item.module_key || '').toUpperCase() === 'APPROVAL');

  const persistSelection = async () => {
    const next: OnboardingDraft = { ...draft, step4_addons: selectedIds };
    await persistOnboardingDraft(next);
    setDraft(next);
  };

  const continueStep = async () => {
    setError('');
    if (!token) { router.replace('/login'); return; }
    setBusy(true);
    try { await persistSelection(); router.push('/setup-awal/step4-pricing'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Pilihan add-on gagal disimpan.'); }
    finally { setBusy(false); }
  };

  const toggleAddon = (id: string) => setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const goBack = async () => {
    if (!loading) await persistSelection().catch(() => undefined);
    router.replace('/setup-awal/step3-unit-usaha');
  };

  return { options, selectedCount: selectedIds.length, hasApprovalAddon, loading, busy, error, toggleAddon, continueStep, goBack };
}
