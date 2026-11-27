//=================================================================================
//apps\mobile\src\features\setup-awal\company\step1-company\hooks\useCompanyIdentityStep.ts
//=================================================================================

import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { getOnboardingDraft, persistOnboardingDraft } from '../../../shared/services/onboarding-draft.service';
import { getIdentityRedirect } from '@/lib/auth/identity-readiness';
import { EMPTY_COMPANY_IDENTITY, type OnboardingDraft } from '../../../shared/types/setup.types';
import { fetchCompanyTypes } from '../services/company-type.service';
import type { CompanyIdentityDraft, CompanyTypeOption } from '../types/company.types';

export function useCompanyIdentityStep() {
  const { token } = useAuth();
  const [draft, setDraft] = useState<OnboardingDraft>({});
  const [company, setCompany] = useState<CompanyIdentityDraft>(EMPTY_COMPANY_IDENTITY);
  const [companyTypes, setCompanyTypes] = useState<CompanyTypeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!token) { router.replace('/login'); return; }
      const identityRedirect = await getIdentityRedirect(token, '/setup-awal/step1-company');
      if (!active) return;
      if (identityRedirect) { router.replace(identityRedirect as any); return; }
      const [saved, types] = await Promise.all([getOnboardingDraft(), fetchCompanyTypes()]);
      if (!active) return;
      setDraft(saved);
      setCompany({ ...EMPTY_COMPANY_IDENTITY, ...saved.step1_company });
      setCompanyTypes(types);
    };
    load()
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Data perusahaan belum dapat dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  const update = <K extends keyof CompanyIdentityDraft>(key: K, value: CompanyIdentityDraft[K]) => setCompany((current) => ({ ...current, [key]: value }));

  const continueStep = async () => {
    setError('');
    if (!token) { router.replace('/login'); return; }
    const npwp = company.npwp.replace(/\D/g, '');
    const nib = company.nib.replace(/\D/g, '');
    if (!company.companyName.trim() || !company.companyType || !company.address.trim() || npwp.length !== 15 || nib.length !== 13) {
      setError('Lengkapi data perusahaan. NPWP harus 15 digit dan NIB 13 digit.');
      return;
    }
    setBusy(true);
    try {
      const next: OnboardingDraft = { ...draft, setup_type: 'company', step1_company: { ...company, npwp, nib } };
      delete next.tenant_application;
      await persistOnboardingDraft(next);
      router.push('/setup-awal/step2-bidang-usaha');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Data perusahaan gagal disimpan.');
    } finally { setBusy(false); }
  };

  return { company, companyTypes, loading, busy, error, update, continueStep, openCatalog: () => router.replace('/products') };
}


