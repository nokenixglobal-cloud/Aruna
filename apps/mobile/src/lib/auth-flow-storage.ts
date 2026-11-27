//========================================
//apps\mobile\src\lib\auth-flow-storage.ts
//========================================

import * as SecureStore from 'expo-secure-store';

const REGISTER_DRAFT_KEY = 'aruna-register-draft';
const TERMS_META_KEY = 'aruna-register-terms';
const ONBOARDING_DRAFT_KEY = 'aruna-onboarding-draft';
const TENANT_STORE_DRAFT_KEY = 'aruna-tenant-store-draft';
const TENANT_TERMS_KEY = 'aruna-tenant-terms';
const TENANT_IDENTITY_DRAFT_KEY = 'aruna-tenant-identity-draft';

export type RegisterDraft = { nama: string; email: string; no_hp: string; password: string; confirmPassword: string };
export type TermsMeta = { accepted: boolean; confirmed: boolean; confirmedAt: string };

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await SecureStore.getItemAsync(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export async function loadRegisterDraft(): Promise<RegisterDraft | null> {
  const raw = await SecureStore.getItemAsync(REGISTER_DRAFT_KEY).catch(() => null);
  if (!raw) return null;
  try { return JSON.parse(raw) as RegisterDraft; } catch { return null; }
}

export async function saveRegisterDraft(draft: RegisterDraft) {
  await SecureStore.setItemAsync(REGISTER_DRAFT_KEY, JSON.stringify(draft));
}

export async function clearRegisterDraft() {
  await SecureStore.deleteItemAsync(REGISTER_DRAFT_KEY).catch(() => undefined);
}

export async function loadTermsMeta(): Promise<TermsMeta | null> {
  const raw = await SecureStore.getItemAsync(TERMS_META_KEY).catch(() => null);
  if (!raw) return null;
  try { return JSON.parse(raw) as TermsMeta; } catch { return null; }
}

export async function acceptTerms() {
  const meta: TermsMeta = { accepted: true, confirmed: true, confirmedAt: new Date().toISOString() };
  await SecureStore.setItemAsync(TERMS_META_KEY, JSON.stringify(meta));
}

export async function clearTermsMeta() {
  await SecureStore.deleteItemAsync(TERMS_META_KEY).catch(() => undefined);
}

export type OnboardingDraft = Record<string, any>;

export async function loadOnboardingDraft(): Promise<OnboardingDraft> {
  return readJson<OnboardingDraft>(ONBOARDING_DRAFT_KEY, {});
}

export async function saveOnboardingDraft(draft: OnboardingDraft) {
  await SecureStore.setItemAsync(ONBOARDING_DRAFT_KEY, JSON.stringify(draft));
}

export async function clearOnboardingDraft() {
  await SecureStore.deleteItemAsync(ONBOARDING_DRAFT_KEY).catch(() => undefined);
}

export type TenantStoreDraft = { name?: string; slug?: string; address?: string; provinceId?: string; provinceName?: string; districtId?: string; districtName?: string; latitude?: number | null; longitude?: number | null; bidang_usaha_id?: string; bidang_usaha_name?: string; billing_period?: 'monthly' | 'yearly' };
export async function loadTenantStoreDraft() { return readJson<TenantStoreDraft>(TENANT_STORE_DRAFT_KEY, {}); }
export async function saveTenantStoreDraft(draft: TenantStoreDraft) { await SecureStore.setItemAsync(TENANT_STORE_DRAFT_KEY, JSON.stringify(draft)); }
export async function clearTenantStoreDraft() { await SecureStore.deleteItemAsync(TENANT_STORE_DRAFT_KEY).catch(() => undefined); }
export async function acceptTenantTerms() { await SecureStore.setItemAsync(TENANT_TERMS_KEY, JSON.stringify({ accepted: true, confirmedAt: new Date().toISOString() })); }
export async function hasAcceptedTenantTerms() {
  const meta = await readJson<{ accepted: boolean } | null>(TENANT_TERMS_KEY, null);
  return meta?.accepted === true;
}
export async function clearTenantTerms() { await SecureStore.deleteItemAsync(TENANT_TERMS_KEY).catch(() => undefined); }
export type TenantIdentityDraft = { ktp_photo_url?: string; selfie_photo_url?: string; reviewed_request_id?: string };
export async function loadTenantIdentityDraft(): Promise<TenantIdentityDraft | null> {
  const raw = await SecureStore.getItemAsync(TENANT_IDENTITY_DRAFT_KEY).catch(() => null);
  if (!raw) return null;
  try { return JSON.parse(raw) as TenantIdentityDraft; } catch { return null; }
}
export async function saveTenantIdentityDraft(draft: TenantIdentityDraft) { await SecureStore.setItemAsync(TENANT_IDENTITY_DRAFT_KEY, JSON.stringify(draft)); }
export async function clearTenantIdentityDraft() { await SecureStore.deleteItemAsync(TENANT_IDENTITY_DRAFT_KEY).catch(() => undefined); }
