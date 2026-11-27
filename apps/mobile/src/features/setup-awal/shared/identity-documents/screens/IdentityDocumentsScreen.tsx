//=================================================================================================
//apps\mobile\src\features\setup-awal\shared\identity-documents\screens\IdentityDocumentsScreen.tsx
//=================================================================================================
import { useEffect, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { File as ExpoFile } from 'expo-file-system';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { useAuth } from '@/contexts/auth-context';
import { API_ORIGIN, apiRequest } from '@/lib/api';
import { loadTenantIdentityDraft, saveTenantIdentityDraft } from '@/lib/auth-flow-storage';
import { useTheme } from '@/theme';
import { TenantSetupStepper } from '@/features/setup-awal/tenant/components/TenantSetupStepper';
import { getOnboardingDraft } from '../../services/onboarding-draft.service';

type Identity = { full_name?: string; phone?: string; nik?: string; tanggal_lahir?: string; address?: string; ktp_photo_url?: string; selfie_photo_url?: string; reviewed_request_id?: string };

function isComplete(identity: Identity) {
  return Boolean(identity.full_name?.trim() && (identity.phone || '').replace(/\D/g, '').length >= 6 && /^\d{16}$/.test((identity.nik || '').replace(/\D/g, '')) && identity.tanggal_lahir && identity.address?.trim());
}

export default function IdentityDocumentsScreen() {
  const { token } = useAuth();
  const { next: rawNext, mode: rawMode, reviewRequestId: rawReviewRequestId } = useLocalSearchParams<{ next?: string | string[]; mode?: string | string[]; reviewRequestId?: string | string[] }>();
  const next = Array.isArray(rawNext) ? rawNext[0] : rawNext;
  const modeValue = Array.isArray(rawMode) ? rawMode[0] : rawMode;
  const reviewRequestId = Array.isArray(rawReviewRequestId) ? rawReviewRequestId[0] : rawReviewRequestId;
  const mode = modeValue === 'tenant' ? 'tenant' : 'company';
  const { palette, tokens } = useTheme();
  const [identity, setIdentity] = useState<Identity>({});
  const [previousStatus, setPreviousStatus] = useState<'PENDING' | 'APPROVED' | 'REJECTED' | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<'ktp' | 'selfie' | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!token) { router.replace('/login'); return; }
    Promise.all([
      apiRequest<any>('/user/profile', token),
      loadTenantIdentityDraft(),
      apiRequest<any>('/user/verification', token).catch(() => null),
    ])
      .then(([profile, docs, verification]) => {
        if (!active) return;
        setPreviousStatus(verification?.status || null);
        setIdentity({
          full_name: profile.full_name || profile.nama_lengkap || '',
          phone: String(profile.phone || profile.no_hp || '').replace(/\D/g, ''),
          nik: String(profile.nik || '').replace(/\D/g, '').slice(0, 16),
          tanggal_lahir: profile.tanggal_lahir || profile.birth_date || '',
          address: profile.address || profile.alamat_rumah || '',
          ...docs,
        });
      })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Data dokumen gagal dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  const ready = useMemo(() => isComplete(identity), [identity]);
  const photoUrl = (path?: string) => path ? (/^https?:\/\//i.test(path) ? path : `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`) : '';

  const uploadImage = async (kind: 'ktp' | 'selfie', asset: ImagePicker.ImagePickerAsset) => {
    if (!token) return;
    setUploading(kind); setError('');
    try {
      const body = new FormData();
      body.append(kind, new ExpoFile(asset.uri));
      const response = await apiRequest<{ url?: string }>(`/user/verification/${kind}`, token, { method: 'POST', body });
      if (!response.url) throw new Error('Server tidak mengembalikan lokasi dokumen.');
      const updated = { ...identity, [`${kind}_photo_url`]: response.url } as Identity;
      setIdentity(updated);
      await saveTenantIdentityDraft({ ...updated, reviewed_request_id: identity.reviewed_request_id });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Foto gagal diunggah.');
    } finally { setUploading(null); }
  };

  const pickAndUpload = async (kind: 'ktp' | 'selfie') => {
    if (!token) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { setError('Izinkan akses foto agar gambar dapat dipilih.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] as any, quality: 0.82, allowsEditing: true });
    if (result.canceled || !result.assets[0]) return;
    await uploadImage(kind, result.assets[0]);
  };

  const captureAndUpload = async (kind: 'ktp' | 'selfie') => {
    if (!token) return;
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) { setError('Izinkan akses kamera untuk mengambil foto.'); return; }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'] as any,
      quality: 0.82,
      allowsEditing: true,
      aspect: kind === 'ktp' ? [16, 10] : [3, 4],
    });
    if (result.canceled || !result.assets[0]) return;
    await uploadImage(kind, result.assets[0]);
  };

  const submit = async () => {
    if (!ready) { setError('Lengkapi Biodata Pribadi terlebih dahulu.'); return; }
    if (!identity.ktp_photo_url || !identity.selfie_photo_url) { setError('Unggah foto KTP dan selfie terlebih dahulu.'); return; }
    if (!token) { router.replace('/login'); return; }
    const fallback = mode === 'tenant' ? '/setup-awal/tenant-create' : '/setup-awal/verification-menunggu';
    const resume = next?.startsWith('/') && !next.startsWith('//') ? next : fallback;
    setSaving(true); setError('');
    try {
      if (mode === 'company' && previousStatus !== 'PENDING' && previousStatus !== 'APPROVED') {
        await apiRequest('/user/verification/submit', token, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ktp_photo_url: identity.ktp_photo_url, selfie_photo_url: identity.selfie_photo_url }),
        });
      }
      if (mode === 'company') {
        const draft = await getOnboardingDraft();
        if (!draft.step1_company || !draft.step3_units || !draft.step4_pricing) {
          throw new Error('Data perusahaan, unit usaha, dan biaya berlangganan harus lengkap terlebih dahulu.');
        }
        const form = new FormData();
        form.append('stage', 'verification');
        form.append('company', JSON.stringify({
          nama_perusahaan: draft.step1_company.companyName,
          bentuk_usaha: draft.step1_company.companyType,
          alamat: draft.step1_company.address,
          npwp: draft.step1_company.npwp,
          nib: draft.step1_company.nib,
        }));
        form.append('unit_usaha', JSON.stringify(draft.step3_units));
        form.append('pricing', JSON.stringify(draft.step4_pricing));
        await apiRequest('/system/setup-awal/submit', token, { method: 'POST', body: form });
        router.replace('/setup-awal/verification-menunggu' as any);
        return;
      }
      if (reviewRequestId) {
        await saveTenantIdentityDraft({ ...identity, reviewed_request_id: reviewRequestId });
      }
      router.replace(resume as any);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Dokumen identitas gagal diajukan.');
    } finally { setSaving(false); }
  };

  return <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: tokens.background }]}>
    {mode === 'tenant' && <TenantSetupStepper currentStep={3} />}
    <View style={styles.pageHeading}>
      <Text style={[styles.title, { color: palette.primary }]}>Dokumen Pemilik</Text>
      <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Unggah foto KTP Anda dan selfie.</Text>
      {((mode === 'company' && previousStatus === 'REJECTED') || (mode === 'tenant' && Boolean(reviewRequestId))) && <View style={[styles.reviewNotice, { backgroundColor: `${palette.danger}10`, borderColor: `${palette.danger}35` }]}>
        <Text style={[styles.reviewNoticeTitle, { color: palette.danger }]}>Dokumen sebelumnya perlu diperbarui</Text>
        <Text style={[styles.reviewNoticeText, { color: tokens.textSoft }]}>Ambil ulang atau pilih foto KTP dan selfie terbaru. Foto terbaru akan dikirim untuk peninjauan ulang.</Text>
      </View>}
    </View>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.loadingText, { color: tokens.textSoft }]}>Memuat dokumen…</Text></View> : <View style={styles.docs}>
        <DocumentUploadSection kind="ktp" title="Foto KTP" description="Pastikan sisi depan KTP terlihat utuh, terang, dan mudah dibaca." path={photoUrl(identity.ktp_photo_url)} busy={uploading === 'ktp'} onCapture={() => void captureAndUpload('ktp')} onPick={() => void pickAndUpload('ktp')} />
        <View style={[styles.sectionDivider, { backgroundColor: tokens.borderSoft }]} />
        <DocumentUploadSection kind="selfie" title="Selfie dengan KTP" description="Wajah dan KTP harus terlihat jelas dalam satu foto." path={photoUrl(identity.selfie_photo_url)} busy={uploading === 'selfie'} onCapture={() => void captureAndUpload('selfie')} onPick={() => void pickAndUpload('selfie')} />
      </View>}
      {!!error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text>}
    </ScrollView>
    <AppStickyActionCard style={styles.sticky}>
      <AppButton title="Kembali" variant="outline" size="small" disabled={saving} onPress={() => router.replace((mode === 'tenant' ? '/setup-awal/tenant-create' : '/setup-awal/step4-pricing') as any)} style={styles.actionButton}>
        <View style={styles.buttonContent}><SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={14} tintColor={palette.primary} /><Text style={[styles.buttonText, { color: palette.primary }]}>Kembali</Text></View>
      </AppButton>
      <AppButton title="Simpan & lanjut" size="small" disabled={loading || saving || !ready || !identity.ktp_photo_url || !identity.selfie_photo_url || !!uploading} loading={saving} onPress={() => void submit()} style={styles.actionButton}>
        <View style={styles.buttonContent}><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Simpan & Lanjut</Text><SymbolView name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }} size={14} tintColor={palette.primaryForeground} /></View>
      </AppButton>
    </AppStickyActionCard>
  </SafeAreaView>;
}

function DocumentUploadSection({ kind, title, description, path, busy, onCapture, onPick }: { kind: 'ktp' | 'selfie'; title: string; description: string; path: string; busy: boolean; onCapture: () => void; onPick: () => void }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.document}>
    <View style={styles.documentHeading}>
      <View style={[styles.documentIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={kind === 'ktp' ? { ios: 'person.text.rectangle', android: 'badge', web: 'badge' } : { ios: 'person.crop.rectangle', android: 'account_box', web: 'account_box' }} size={17} tintColor={palette.primary} /></View>
      <View style={styles.documentCopy}>
        <Text style={[styles.documentTitle, { color: tokens.foreground }]}>{title}</Text>
        <Text style={[styles.documentDescription, { color: tokens.textSoft }]}>{description}</Text>
      </View>
      {!!path && <View style={[styles.completeMark, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={13} tintColor={palette.primary} /></View>}
    </View>
    {path ? <Image source={{ uri: path }} style={[styles.preview, kind === 'selfie' && styles.selfiePreview, { borderColor: tokens.borderSoft }]} resizeMode="cover" /> : <View style={[styles.placeholder, kind === 'selfie' && styles.selfiePreview, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}><SymbolView name={kind === 'ktp' ? { ios: 'rectangle.dashed', android: 'crop_free', web: 'crop_free' } : { ios: 'camera', android: 'photo_camera', web: 'photo_camera' }} size={24} tintColor={tokens.textSoft} /><Text style={[styles.placeholderText, { color: tokens.textSoft }]}>{kind === 'ktp' ? 'Pratinjau KTP' : 'Pratinjau selfie'}</Text></View>}
    <View style={styles.sourceActions}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${path ? 'Ganti' : 'Ambil'} ${title} dengan kamera`} onPress={onCapture} disabled={busy} style={({ pressed }) => [styles.sourceButton, { backgroundColor: tokens.primarySoft, opacity: busy ? 0.65 : pressed ? 0.78 : 1 }]}>
        {busy ? <ActivityIndicator size="small" color={palette.primary} /> : <><SymbolView name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }} size={15} tintColor={palette.primary} /><Text style={[styles.pickText, { color: palette.primary }]}>{path ? 'Ambil ulang' : 'Kamera'}</Text></>}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${path ? 'Ganti' : 'Pilih'} ${title} dari galeri`} onPress={onPick} disabled={busy} style={({ pressed }) => [styles.sourceButton, { borderColor: tokens.borderSoft, backgroundColor: tokens.card, opacity: busy ? 0.65 : pressed ? 0.78 : 1 }]}>
        <SymbolView name={{ ios: 'photo', android: 'photo_library', web: 'photo_library' }} size={15} tintColor={tokens.textSoft} />
        <Text style={[styles.pickText, { color: tokens.textSoft }]}>Galeri</Text>
      </Pressable>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, pageHeading: { paddingHorizontal: 17, paddingTop: 10, paddingBottom: 5, gap: 4 }, eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 0.8 }, title: { fontSize: 18, fontWeight: '800' }, subtitle: { fontSize: 11, lineHeight: 16 }, reviewNotice: { marginHorizontal: 17, marginTop: 8, padding: 11, borderWidth: 1, borderRadius: 12, gap: 4 }, reviewNoticeTitle: { fontSize: 11, fontWeight: '800' }, reviewNoticeText: { fontSize: 10, lineHeight: 15 }, content: { flexGrow: 1, paddingHorizontal: 17, paddingTop: 12, paddingBottom: 14 }, loading: { minHeight: 140, alignItems: 'center', justifyContent: 'center', gap: 9 }, loadingText: { fontSize: 11 }, docs: { gap: 16 }, sectionDivider: { height: StyleSheet.hairlineWidth, marginVertical: 2 }, document: { alignItems: 'stretch', gap: 11 }, documentHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 }, documentIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, documentCopy: { flex: 1, gap: 3 }, documentTitle: { fontSize: 13, fontWeight: '800' }, documentDescription: { fontSize: 10, lineHeight: 15 }, completeMark: { width: 25, height: 25, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }, preview: { width: '100%', aspectRatio: 1.58, borderRadius: 11, backgroundColor: '#ddd', borderWidth: StyleSheet.hairlineWidth }, selfiePreview: { aspectRatio: 1.2 }, placeholder: { width: '100%', aspectRatio: 1.58, borderRadius: 11, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 7 }, placeholderText: { fontSize: 10, fontWeight: '700' }, sourceActions: { flexDirection: 'row', gap: 8 }, sourceButton: { flex: 1, minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderWidth: StyleSheet.hairlineWidth, borderColor: 'transparent', borderRadius: 11 }, pickText: { fontSize: 11, fontWeight: '800' }, error: { marginTop: 10, fontSize: 10, lineHeight: 15 }, sticky: { flexDirection: 'row', alignItems: 'stretch', gap: 9, marginHorizontal: 6 }, actionButton: { flex: 1, minWidth: 0, minHeight: 42 }, buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }, buttonText: { fontSize: 10, fontWeight: '800' },
});
