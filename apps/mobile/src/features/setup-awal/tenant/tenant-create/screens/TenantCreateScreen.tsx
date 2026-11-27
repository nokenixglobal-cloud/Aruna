import { useCallback, useEffect, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppSearchableSelect, type AppSelectOption } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest, fetchTenantOnboarding } from '@/lib/api';
import { clearTenantIdentityDraft, clearTenantStoreDraft, hasAcceptedTenantTerms, loadOnboardingDraft, loadTenantIdentityDraft, loadTenantStoreDraft, saveOnboardingDraft, saveTenantStoreDraft, type TenantIdentityDraft } from '@/lib/auth-flow-storage';
import { useTheme } from '@/theme';
import { TenantSetupStepper } from '../../components/TenantSetupStepper';
import { AppMapPicker } from '@/components/ui/common/AppMapPicker';

type Form = { name: string; slug: string; address: string; provinceId: string; provinceName: string; districtId: string; districtName: string; latitude: number | null; longitude: number | null; bidang_usaha_id: string; bidang_usaha_name: string };
const empty: Form = { name: '', slug: '', address: '', provinceId: '', provinceName: '', districtId: '', districtName: '', latitude: null, longitude: null, bidang_usaha_id: '', bidang_usaha_name: '' };
const unwrap = (value: any) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
const slugify = (value: string) => value.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-');

export default function TenantCreateScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [form, setForm] = useState<Form>(empty);
  const [identity, setIdentity] = useState<TenantIdentityDraft>({});
  const [provinces, setProvinces] = useState<AppSelectOption[]>([]);
  const [districts, setDistricts] = useState<AppSelectOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [slugEdited, setSlugEdited] = useState(false);
  const [rejectedApplicationId, setRejectedApplicationId] = useState('');
  const [rejectedDocumentsReviewed, setRejectedDocumentsReviewed] = useState(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    if (!token) { router.replace('/login'); return; }
    setLoading(true);
    Promise.all([
      loadTenantStoreDraft(),
      apiRequest<any>('/user/profile', token),
      fetchTenantOnboarding(token).catch(() => ({ application: null })),
      hasAcceptedTenantTerms(),
      loadTenantIdentityDraft(),
    ]).then(async ([draft, profile, onboarding, accepted, documents]) => {
      if (!active) return;
      if (!accepted) { router.replace('/tenant/tenant-select' as any); return; }
      const application = onboarding.application;
      if (application?.status === 'WAITING_PAYMENT') { router.replace('/setup-awal/step5-payment/method' as any); return; }
      if (application?.status === 'WAITING_VERIFICATION' || application?.status === 'PENDING') { router.replace('/setup-awal/tenant-waiting-approval'); return; }
      if (application?.status === 'APPROVED' && application.tenant_id) { router.replace(`/dashboard/${application.tenant_id}` as any); return; }

      const rejected = application?.status === 'REJECTED';
      if (rejected) {
        const rejectedId = String(application.id || '');
        setRejectedApplicationId(rejectedId);
        const reviewed = Boolean(rejectedId && documents?.reviewed_request_id === rejectedId);
        setRejectedDocumentsReviewed(reviewed);
        if (documents?.ktp_photo_url && documents?.selfie_photo_url) {
          setIdentity(documents);
        } else if (application.ktp_photo_url && application.selfie_photo_url) {
          setIdentity({ ktp_photo_url: application.ktp_photo_url, selfie_photo_url: application.selfie_photo_url });
        } else {
          setIdentity({});
          await clearTenantIdentityDraft();
        }
      } else {
        setRejectedApplicationId('');
        setRejectedDocumentsReviewed(false);
        setIdentity(documents || {});
      }
      const accountName = String(profile.full_name || profile.nama_lengkap || profile.nama || '').trim();
      const draftName = String(draft.name || '');
      const initialName = rejected
        ? String(draftName || application.store_name || accountName).trim()
        : String(draftName || accountName).trim();
      const initial: Form = rejected ? {
        name: initialName, slug: String(draft.slug || application.slug || slugify(initialName)),
        address: application.address || profile.address || profile.alamat_rumah || '',
        provinceId: String(application.provinsi_id || profile.provinsi_id || ''), provinceName: application.provinsi_name || profile.provinsi_name || '',
        districtId: String(application.kabupaten_id || profile.kabupaten_id || ''), districtName: application.kabupaten_name || profile.kabupaten_name || '',
        latitude: draft.latitude != null ? Number(draft.latitude) : application.latitude == null ? null : Number(application.latitude),
        longitude: draft.longitude != null ? Number(draft.longitude) : application.longitude == null ? null : Number(application.longitude),
        bidang_usaha_id: String(draft.bidang_usaha_id || application.bidang_usaha_id || ''),
        bidang_usaha_name: draft.bidang_usaha_name || application.bidang_usaha_name || '',
      } : {
        ...empty,
        ...draft,
        name: initialName,
        slug: String(draft.slug || slugify(initialName)),
        address: profile.address || profile.alamat_rumah || '',
        provinceId: profile.provinsi_id ? String(profile.provinsi_id) : '', provinceName: profile.provinsi_name || '',
        districtId: profile.kabupaten_id ? String(profile.kabupaten_id) : '', districtName: profile.kabupaten_name || '',
        latitude: draft.latitude == null ? null : Number(draft.latitude),
        longitude: draft.longitude == null ? null : Number(draft.longitude),
      };
      if (!initial.bidang_usaha_id) { router.replace('/setup-awal/tenant-bidang-usaha' as any); return; }
      setForm(initial);
      setSlugEdited(Boolean(initial.slug && initial.slug !== slugify(initial.name)));
      setReady(true);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Data toko tidak dapat dimuat.'); })
      .finally(() => { if (active) setLoading(false); });

    apiRequest<any>('/wilayah/provinsi', token).then((data) => {
      if (active) setProvinces(unwrap(data).map((item: any) => ({ value: String(item.id), label: item.name })));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [token]));

  useEffect(() => {
    if (!ready || !token || !form.provinceId) { setDistricts([]); return; }
    let active = true;
    apiRequest<any>(`/wilayah/kabupaten?provinsi_id=${encodeURIComponent(form.provinceId)}`, token)
      .then((data) => { if (active) setDistricts(unwrap(data).map((item: any) => ({ value: String(item.id), label: item.name }))); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Kabupaten/kota gagal dimuat.'); });
    return () => { active = false; };
  }, [token, form.provinceId, ready]);

  useEffect(() => { if (ready) void saveTenantStoreDraft(form).catch(() => undefined); }, [form, ready]);

  const updateName = (name: string) => setForm((current) => ({ ...current, name, slug: !slugEdited ? slugify(name) : current.slug }));

  const submit = async () => {
    if (!token) { router.replace('/login'); return; }
    if (!form.bidang_usaha_id || form.name.trim().length < 3 || form.slug.trim().length < 3 || form.address.trim().length < 3 || !form.provinceId || !form.districtId || form.latitude == null || form.longitude == null) {
      setError('Lengkapi identitas toko, wilayah, dan titik lokasi pada peta.');
      return;
    }
    const rejectedDocsNeedReview = Boolean(rejectedApplicationId && !rejectedDocumentsReviewed);
    if (!identity.ktp_photo_url || !identity.selfie_photo_url || rejectedDocsNeedReview) {
      await saveTenantStoreDraft(form);
      router.push({ pathname: '/setup-awal/dokumen-penanggung-jawab', params: { mode: 'tenant', next: '/setup-awal/tenant-create', ...(rejectedDocsNeedReview ? { reviewRequestId: rejectedApplicationId } : {}) } } as any);
      return;
    }

    setSaving(true); setError('');
    try {
      const stored = await loadTenantStoreDraft();
      const billingCycle = stored.billing_period === 'monthly' ? 'MONTHLY' : 'YEARLY';
      const priceList = unwrap(await apiRequest<any>('/master/pricing-bidang-usaha', token));
      const selectedPrice = priceList.find((item: any) => String(item.bidang_usaha_id) === form.bidang_usaha_id && String(item.billing_cycle).toUpperCase() === billingCycle && item.is_active !== false);
      const amount = Number(selectedPrice?.final_price ?? selectedPrice?.price ?? 0);
      if (!selectedPrice || !Number.isFinite(amount) || amount <= 0) throw new Error('Harga bidang usaha untuk periode yang dipilih belum tersedia.');
      const application = {
        name: form.name.trim(), slug: form.slug.trim().toLowerCase(), description: '', address: form.address.trim(),
        provinsi_id: form.provinceId, kabupaten_id: form.districtId, bidang_usaha_id: form.bidang_usaha_id,
        latitude: form.latitude, longitude: form.longitude,
        ktp_photo_url: identity.ktp_photo_url, selfie_photo_url: identity.selfie_photo_url,
        billing_cycle: billingCycle,
      };
      const onboardingDraft = await loadOnboardingDraft();
      const tenantDraft = {
        ...onboardingDraft,
        setup_type: 'tenant',
        step2_billing_period: stored.billing_period || 'yearly',
        step4_pricing: { total: amount },
        tenant_application: application,
      };
      delete tenantDraft.step1_company;
      delete tenantDraft.step2_bidang_usaha;
      delete tenantDraft.step3_units;
      delete tenantDraft.step4_addons;
      await saveOnboardingDraft(tenantDraft);
      await apiRequest('/tenant/onboarding/submit', token, {
        method: 'POST',
        body: JSON.stringify(application),
      });
      if (rejectedApplicationId) {
        await saveTenantIdentityDraft({ ...identity, reviewed_request_id: undefined });
      }
      router.replace('/setup-awal/tenant-waiting-approval' as any);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Pengajuan toko gagal dikirim.'); }
    finally { setSaving(false); }
  };

  const documentsReady = Boolean(identity.ktp_photo_url && identity.selfie_photo_url);
  return <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: tokens.background }]}>
    <TenantSetupStepper currentStep={2} />
    <View style={styles.pageHeading}>
      <Text style={[styles.title, { color: palette.primary }]}>Data Toko</Text>
      <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Lengkapi identitas dan data usaha anda.</Text>
    </View>
    <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {loading ? <AppCard style={styles.loading}><Text style={[styles.subtitle, { color: tokens.textSoft }]}>Menyiapkan formulir toko…</Text></AppCard> : <>
          <View style={styles.formSection}>
            <View style={styles.formHeading}>
              <Text style={[styles.formTitle, { color: tokens.foreground }]}>Identitas toko</Text>
              <Text style={[styles.formHint, { color: tokens.textSoft }]}>Informasi ini digunakan pada profil toko anda.</Text>
            </View>
            <View style={styles.fieldSummaryText}>
              <Text style={[styles.fieldLabel, { color: palette.primary }]}>BIDANG USAHA</Text>
              <Text style={[styles.fieldName, { color: tokens.foreground }]}>{form.bidang_usaha_name || 'Bidang usaha terpilih'}</Text>
            </View>
            <AppTextInput label="Nama toko" required value={form.name} onChangeText={updateName} placeholder="Contoh: Aruna Mart" maxLength={120} density="compact" />
            <AppTextInput label="Identitas toko / URL" required value={form.slug} onChangeText={(slug) => { setSlugEdited(true); setForm((current) => ({ ...current, slug: slugify(slug) })); }} helperText={form.slug ? `aruna.test/tenant/${form.slug}` : 'URL toko akan dibuat dari identitas ini'} placeholder="nama-toko" autoCapitalize="none" density="compact" />
            <AppTextInput label="Alamat toko" required value={form.address} onChangeText={(address) => setForm((current) => ({ ...current, address }))} placeholder="Alamat lengkap toko" multiline density="compact" />
            <AppSearchableSelect label="Provinsi" required value={form.provinceId} options={provinces} placeholder="Pilih provinsi" searchPlaceholder="Cari provinsi…" onValueChange={(provinceId, option) => setForm((current) => ({ ...current, provinceId, provinceName: option.label, districtId: '', districtName: '' }))} />
            <AppSearchableSelect label="Kabupaten / Kota" required value={form.districtId} options={districts} placeholder={form.provinceId ? 'Pilih kabupaten/kota' : 'Pilih provinsi terlebih dahulu'} searchPlaceholder="Cari kabupaten/kota…" disabled={!form.provinceId} onValueChange={(districtId, option) => setForm((current) => ({ ...current, districtId, districtName: option.label }))} />
            <View style={styles.locationSection}>
              <View style={styles.formHeading}>
                <Text style={[styles.formTitle, { color: tokens.foreground }]}>Titik lokasi toko *</Text>
                <Text style={[styles.formHint, { color: tokens.textSoft }]}>Pilih posisi toko pada peta. Lokasi ini ikut dikirim bersama pengajuan untuk ditinjau Super Admin.</Text>
              </View>
              <AppMapPicker
                latitude={form.latitude}
                longitude={form.longitude}
                accessibilityLabel="Pilih titik lokasi toko"
                emptyHint="Ketuk peta untuk menetapkan titik lokasi toko."
                onChange={(latitude, longitude) => setForm((current) => ({ ...current, latitude, longitude }))}
              />
            </View>
          </View>
          <AppCard style={styles.review}>
            <Text style={[styles.reviewTitle, { color: tokens.foreground }]}>Ringkasan toko</Text>
            <Text style={[styles.reviewName, { color: palette.primary }]}>{form.name.trim() || 'Nama toko Anda'}</Text>
            <Text style={[styles.reviewMeta, { color: tokens.textSoft }]}>{[form.districtName, form.provinceName].filter(Boolean).join(', ') || 'Pilih lokasi toko'}</Text>
            <View style={[styles.reviewStatus, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.reviewStatusText, { color: palette.primary }]}>{documentsReady ? 'Dokumen penanggung jawab lengkap' : 'Dokumen penanggung jawab belum diunggah'}</Text></View>
          </AppCard>
          {!!error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text>}
        </>}
      </ScrollView>
    </KeyboardAvoidingView>
    {!loading && <AppStickyActionCard style={styles.actions}>
      <AppButton title="Kembali" variant="outline" size="small" disabled={saving} onPress={() => router.back()} style={styles.action} />
      <AppButton title={rejectedApplicationId && !rejectedDocumentsReviewed ? 'Perbarui dokumen' : 'Lanjutkan'} size="small" loading={saving} onPress={() => void submit()} style={styles.action} />
    </AppStickyActionCard>}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, keyboard: { flex: 1 }, pageHeading: { paddingHorizontal: 17, paddingTop: 10, paddingBottom: 4, gap: 3 }, title: { fontSize: 18, fontWeight: '800' }, subtitle: { maxWidth: 360, fontSize: 11, lineHeight: 16 }, content: { flexGrow: 1, padding: 14, gap: 12, paddingBottom: 16 },
  loading: { minHeight: 90, alignItems: 'center', justifyContent: 'center' }, formSection: { gap: 13 }, formHeading: { gap: 3, marginBottom: 2 }, formTitle: { fontSize: 14, fontWeight: '800' }, formHint: { fontSize: 10, lineHeight: 15 }, review: { gap: 5 }, reviewTitle: { fontSize: 11, fontWeight: '800' },
  fieldSummaryText: { gap: 3, paddingVertical: 2 }, fieldLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.8 }, fieldName: { fontSize: 12, fontWeight: '800' },
  reviewName: { fontSize: 15, fontWeight: '800' }, reviewMeta: { fontSize: 10 }, reviewStatus: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 6, marginTop: 4 },
  reviewStatusText: { fontSize: 9, fontWeight: '700' }, error: { fontSize: 11, lineHeight: 16 }, actions: { flexDirection: 'row', gap: 9, marginHorizontal: 6, marginBottom: 2 }, action: { flex: 1, minHeight: 41 },
  locationSection: { gap: 9, marginTop: 3 },
});
