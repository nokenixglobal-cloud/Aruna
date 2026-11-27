import { useEffect, useMemo, useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { getOnboardingDraft, persistOnboardingDraft } from '../../../shared/services/onboarding-draft.service';
import type { BillingPeriod, OnboardingDraft } from '../../../shared/types/setup.types';
import { fetchBusinessFields } from '../../step2-bidang-usaha/services/business-field.service';
import { buildSelectedAddons, fetchActiveAddonModules, restoreSelectedAddonIds } from '../services/addon-module.service';
import { buildPricingLines, fetchCompanyTypePricing, fetchSetupPricing, type CompanyTypePricingRecord } from '../services/pricing.service';
import type { AddonModuleRecord } from '../types/addon-module.types';
import type { PricingRecord } from '../types/pricing.types';

export function usePricingStep() {
  const { token } = useAuth();
  const [draft, setDraft] = useState<OnboardingDraft>({});
  const [fields, setFields] = useState<any[]>([]);
  const [prices, setPrices] = useState<PricingRecord[]>([]);
  const [addonRecords, setAddonRecords] = useState<AddonModuleRecord[]>([]);
  const [companyTypeName, setCompanyTypeName] = useState('');
  const [companyTypePrices, setCompanyTypePrices] = useState<CompanyTypePricingRecord[]>([]);
  const [period, setPeriod] = useState<BillingPeriod>('monthly');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      const saved = await getOnboardingDraft();
      const companyTypeCode = String(saved.step1_company?.companyType || '').trim();
      const [businessFields, pricingRows, addons, companyPricing] = await Promise.all([
        fetchBusinessFields(),
        fetchSetupPricing(),
        fetchActiveAddonModules(),
        saved.setup_type === 'organizer' || !companyTypeCode
          ? Promise.resolve(null)
          : fetchCompanyTypePricing(companyTypeCode),
      ]);
      if (!active) return;
      setDraft(saved);
      setFields(businessFields);
      setPrices(pricingRows);
      setAddonRecords(addons);
      setCompanyTypeName(companyPricing?.name || '');
      setCompanyTypePrices(companyPricing?.records || []);
      const savedPeriod = saved.subscription_billing_period || saved.step4_pricing?.billing_period;
      if (savedPeriod === 'monthly' || savedPeriod === 'yearly') setPeriod(savedPeriod);
    };
    load()
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Ringkasan setup belum dapat dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedAddonIds = useMemo(() => restoreSelectedAddonIds(draft), [draft]);
  const pricingLines = useMemo(() => buildPricingLines(draft, fields, prices, period), [draft, fields, prices, period]);
  const addons = useMemo(() => buildSelectedAddons(addonRecords, selectedAddonIds, period), [addonRecords, selectedAddonIds, period]);
  const hasCompanyType = draft.setup_type !== 'organizer';

  const companyTypePriceFor = (cycle: BillingPeriod) => {
    if (!hasCompanyType) return 0;
    const cycleCode = cycle === 'yearly' ? 'YEARLY' : 'MONTHLY';
    const row = companyTypePrices.find((item) => String(item.billing_cycle || '').toUpperCase() === cycleCode);
    return Number(row?.final_price ?? row?.price ?? 0);
  };

  const estimateFor = (cycle: BillingPeriod) => {
    const lines = buildPricingLines(draft, fields, prices, cycle);
    const addonTotal = buildSelectedAddons(addonRecords, selectedAddonIds, cycle).reduce((sum, item) => sum + item.price, 0);
    const validFields = lines.length > 0 && lines.every((item) => item.pricePerUnit > 0 && item.unitCount > 0);
    const validAddons = selectedAddonIds.every((id) => {
      const cycleCode = cycle === 'yearly' ? 'YEARLY' : 'MONTHLY';
      const row = addonRecords.find((item) => String(item.addon_module_id) === id && String(item.billing_cycle || '').toUpperCase() === cycleCode);
      return Number(row?.final_price ?? row?.price ?? 0) > 0;
    });
    const companyTypeSubtotal = companyTypePriceFor(cycle);
    const validCompanyType = !hasCompanyType || companyTypeSubtotal > 0;
    return {
      total: lines.reduce((sum, item) => sum + item.subtotal, 0) + addonTotal + companyTypeSubtotal,
      available: validFields && validAddons && validCompanyType,
    };
  };

  const monthlyEstimate = estimateFor('monthly');
  const yearlyEstimate = estimateFor('yearly');
  const selectedEstimate = period === 'yearly' ? yearlyEstimate : monthlyEstimate;
  const setupTotal = selectedEstimate.total;
  const companyTypeSubtotal = companyTypePriceFor(period);

  const continueStep = async () => {
    setError('');
    if (!token) { router.replace('/login'); return; }
    if (!selectedEstimate.available || setupTotal <= 0) { setError('Lengkapi tarif Company Type, unit usaha, dan add-on untuk periode yang dipilih sebelum melanjutkan.'); return; }
    setBusy(true);
    const detail = pricingLines.map((line) => ({
      bidang_usaha_id: line.id,
      id: line.id,
      nama: line.name,
      unitCount: line.unitCount,
      units: draft.step3_units?.[line.id] || [],
      price_per_unit: line.pricePerUnit,
      discount_rp: line.discountRp,
      discount_pct: line.discountPct,
      subtotal: line.subtotal,
      billing_period: period,
    }));
    const next: OnboardingDraft = {
      ...draft,
      subscription_billing_period: period,
      step4_pricing: {
        billing_period: period,
        company_type: hasCompanyType ? { name: companyTypeName, price: companyTypeSubtotal } : null,
        company_type_subtotal: companyTypeSubtotal,
        total: setupTotal,
        addons,
        detail,
      },
    };
    try { await persistOnboardingDraft(next); setDraft(next); router.push('/setup-awal/dokumen-penanggung-jawab?mode=company&next=%2Fsetup-awal%2Fverification-menunggu'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Ringkasan setup gagal disimpan.'); }
    finally { setBusy(false); }
  };

  return {
    pricingLines,
    unitMap: draft.step3_units || {},
    addons,
    addonRecords,
    companyTypeName,
    companyTypeSubtotal,
    period,
    setPeriod,
    setupTotal,
    monthlyEstimate,
    yearlyEstimate,
    loading,
    busy,
    error,
    continueStep,
    goBack: () => router.replace('/setup-awal/step4-addon'),
  };
}
