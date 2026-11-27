//============================================================================================
//apps\mobile\src\features\company\company-profile\identitas\screens\CompanyIdentityScreen.tsx
//============================================================================================
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useAuth } from '@/contexts/auth-context';
import { API_ORIGIN } from '@/lib/api';
import { useTheme } from '@/theme';
import { CompanyProfilePageFrame } from '../../components/CompanyProfilePageFrame';
import { CompanyMapPicker } from '../components/CompanyMapPicker';
import { useCompanyIdentity } from '../hooks/useCompanyIdentity';
import type { CompanyIdentityRegionLevel } from '../types/company-identity.types';

export function CompanyIdentityScreen() {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const data = useCompanyIdentity(token); const [editing, setEditing] = useState(false); const [logoVersion, setLogoVersion] = useState(0);
  const back = () => router.replace('/dashboard/company/company-profile' as any);
  const save = async () => { if (await data.save()) setEditing(false); };
  const closeEditor = () => { if (!data.saving && !data.uploading) { data.reset(); setEditing(false); } };
  const chooseLogo = useCallback(async () => { const permission = await ImagePicker.requestMediaLibraryPermissionsAsync(); if (!permission.granted) { Alert.alert('Izin foto diperlukan', 'Izinkan akses foto untuk memilih logo perusahaan.'); return; } const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.86 }); if (picked.canceled || !picked.assets[0]) return; const asset = picked.assets[0]; const uploaded = await data.uploadLogo({ uri: asset.uri, name: asset.fileName || `company-logo-${Date.now()}.jpg`, mimeType: asset.mimeType }); if (uploaded) setLogoVersion(Date.now()); }, [data.uploadLogo]);
  const changeRegion = (level: CompanyIdentityRegionLevel, value: string) => {
    if (level === 'provinsi') { data.setField('provinsi_id', value); data.setField('kabupaten_id', ''); data.setField('kecamatan_id', ''); data.setField('desa_id', ''); }
    else if (level === 'kabupaten') { data.setField('kabupaten_id', value); data.setField('kecamatan_id', ''); data.setField('desa_id', ''); }
    else if (level === 'kecamatan') { data.setField('kecamatan_id', value); data.setField('desa_id', ''); }
    else data.setField('desa_id', value);
  };
  const logo = resolveCompanyLogo(data.form.company_logo);
  const displayLogo = logo ? withCacheVersion(logo, logoVersion) : null;
  const addressReady = Boolean(data.form.provinsi_id && data.form.kabupaten_id && /^\d{5}$/.test(data.form.postal_code));
  return <>
  <CompanyProfilePageFrame title="Identitas Perusahaan" subtitle="Informasi resmi perusahaan" onBack={back} onRefresh={() => void data.reload(true)} refreshing={data.refreshing} stickyFooter={data.data ? <AppStickyActionCard style={styles.sticky}>
    <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Perbarui profil</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Pastikan informasi perusahaan akurat.</Text></View>
    <AppButton title="Ubah" size="small" onPress={() => { data.reset(); setEditing(true); }}><View style={styles.buttonContent}><SymbolView name={{ ios: 'pencil', android: 'edit', web: 'edit' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Ubah</Text></View></AppButton>
  </AppStickyActionCard> : undefined}>
    {data.loading && !data.data ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat identitas perusahaan…</Text></View> : !data.data ? <AppEmptyState icon={{ ios: 'building.2', android: 'business', web: 'business' }} title="Identitas belum tersedia" description={data.error || 'Data identitas perusahaan tidak ditemukan.'} /> : <>
      {!!data.error && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.error, { color: palette.danger }]}>{data.error}</Text></AppCard>}{!!data.notice && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.notice, { color: palette.success }]}>{data.notice}</Text></AppCard>}
        <View style={styles.hero}>{displayLogo ? <Image source={{ uri: displayLogo }} resizeMode="contain" style={styles.logo} /> : <View style={[styles.logo, styles.logoFallback, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'building.2', android: 'business', web: 'business' }} size={23} tintColor={palette.primary} /></View>}<View style={styles.heroCopy}><View style={[styles.statusPill, { backgroundColor: data.data.is_active === false ? tokens.surfaceSoft : tokens.primarySoft }]}><Text style={[styles.statusText, { color: data.data.is_active === false ? tokens.textSoft : palette.primary }]}>{data.data.is_active === false ? 'Nonaktif' : 'Aktif'}</Text></View><Text style={[styles.companyName, { color: tokens.foreground }]}>{data.data.company_name}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.data.company_type_name || 'Bentuk usaha belum tersedia'}</Text>{!!data.data.tagline && <Text style={[styles.caption, { color: tokens.textSoft }]}>{data.data.tagline}</Text>}</View></View>
        <View style={styles.infoSection}><Text style={[styles.sectionEyebrow, { color: palette.primary }]}>DATA PERUSAHAAN</Text><Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Informasi utama ini berasal dari data yang dimasukkan saat setup awal.</Text>{[['Nama perusahaan', data.data.company_name], ['Bentuk badan usaha', data.data.company_type_name || data.data.company_type_kode], ['Alamat awal', data.data.company_address]].map(([label, value]) => <InfoRow key={String(label)} label={String(label)} value={value == null ? '' : String(value)} tokens={tokens} />)}</View>
        <View style={styles.infoSection}><Text style={[styles.sectionEyebrow, { color: palette.primary }]}>LEGALITAS UTAMA</Text><Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>NIB dan NPWP dikelola melalui modul Legalitas.</Text><InfoRow label="NPWP" value={data.data.npwp} tokens={tokens} /><InfoRow label="NIB" value={data.data.nib} tokens={tokens} /></View>
        <View style={styles.infoSection}><Text style={[styles.sectionEyebrow, { color: palette.primary }]}>ALAMAT DAN KONTAK</Text>{[['Provinsi', data.data.provinsi_name], ['Kabupaten / Kota', data.data.kabupaten_name], ['Kecamatan', data.data.kecamatan_name], ['Desa / Kelurahan', data.data.desa_name], ['Kode pos', data.data.postal_code], ['Titik peta', data.data.latitude != null && data.data.longitude != null ? `${Number(data.data.latitude).toFixed(6)}, ${Number(data.data.longitude).toFixed(6)}` : null], ['Email', data.data.company_email], ['Telepon', data.data.no_telp], ['Website', data.data.website], ['Instagram', data.data.instagram], ['Facebook', data.data.facebook], ['TikTok', data.data.tiktok], ['Kode perusahaan', data.data.code]].map(([label, value]) => <InfoRow key={String(label)} label={String(label)} value={value == null ? '' : String(value)} tokens={tokens} />)}</View>
    </>}
  </CompanyProfilePageFrame>
  <AppBottomSheet visible={editing} onClose={closeEditor} title="Edit Identitas Perusahaan" subtitle="Perbarui informasi resmi perusahaan." scrollable maxHeight="92%" stickyFooter={<AppFormActions onCancel={closeEditor} onSubmit={() => void save()} cancelDisabled={data.saving || data.uploading} submitDisabled={data.uploading || !data.form.company_name.trim() || !addressReady} submitting={data.saving} />}>
    {!!data.error && <Text accessibilityRole="alert" style={[styles.sheetMessage, { color: palette.danger }]}>{data.error}</Text>}
    {!!data.notice && <Text accessibilityRole="text" style={[styles.sheetMessage, { color: palette.success }]}>{data.notice}</Text>}
    <View style={styles.form}>
      <Pressable accessibilityRole="button" accessibilityLabel={data.uploading ? 'Mengunggah logo perusahaan' : 'Ketuk untuk mengganti logo perusahaan'} disabled={data.uploading} onPress={() => void chooseLogo()} style={({ pressed }) => [styles.logoPicker, { backgroundColor: pressed ? tokens.surfaceSoft : tokens.card, borderColor: tokens.borderSoft, opacity: data.uploading ? 0.65 : 1 }]}>
        {displayLogo ? <Image source={{ uri: displayLogo }} resizeMode="contain" style={styles.logoPickerImage} /> : <View style={[styles.logoPickerImage, styles.logoFallback, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'building.2', android: 'business', web: 'business' }} size={18} tintColor={palette.primary} /></View>}
        <View style={styles.logoPickerCopy}><Text style={[styles.logoPickerTitle, { color: tokens.foreground }]}>Logo perusahaan</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.uploading ? 'Mengunggah logo…' : 'Ketuk baris ini untuk memilih atau mengganti logo'}</Text></View>
        {data.uploading ? <ActivityIndicator size="small" color={palette.primary} /> : <SymbolView name={{ ios: 'arrow.triangle.2.circlepath.camera', android: 'photo_camera', web: 'photo_camera' }} size={18} tintColor={palette.primary} />}
      </Pressable>
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeading}><Text style={[styles.sectionEyebrow, { color: palette.primary }]}>DATA PERUSAHAAN DARI SETUP AWAL</Text><Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Data berikut menjadi identitas onboarding dan tidak diubah dari menu ini.</Text></View>
        <View style={styles.onboardingInfo}>
          <InfoRow label="Nama perusahaan" value={data.data?.company_name} tokens={tokens} />
          <InfoRow label="Bentuk badan usaha" value={data.data?.company_type_name || data.data?.company_type_kode} tokens={tokens} />
          <InfoRow label="Alamat awal" value={data.data?.company_address} tokens={tokens} />
          <Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>NIB dan NPWP ditampilkan di halaman Identitas dan dikelola melalui modul Legalitas.</Text>
        </View>
      </View>
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeading}><Text style={[styles.sectionEyebrow, { color: palette.primary }]}>LENGKAPI ALAMAT PERUSAHAAN</Text><Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Pilih wilayah dan titik lokasi agar alamat perusahaan lebih akurat.</Text></View>
        <AppSearchableSelect label="Provinsi" required options={selectOptions(data.regions.provinsi)} value={data.form.provinsi_id} placeholder={data.loadingRegions.provinsi ? 'Memuat provinsi…' : 'Pilih provinsi'} searchPlaceholder="Cari provinsi…" onValueChange={(value) => changeRegion('provinsi', value)} />
        <AppSearchableSelect label="Kabupaten / Kota" required options={selectOptions(data.regions.kabupaten)} value={data.form.kabupaten_id} disabled={!data.form.provinsi_id || data.loadingRegions.kabupaten} placeholder={!data.form.provinsi_id ? 'Pilih provinsi dahulu' : data.loadingRegions.kabupaten ? 'Memuat kabupaten/kota…' : 'Pilih kabupaten/kota'} searchPlaceholder="Cari kabupaten/kota…" onValueChange={(value) => changeRegion('kabupaten', value)} />
        <AppSearchableSelect label="Kecamatan" options={selectOptions(data.regions.kecamatan)} value={data.form.kecamatan_id} disabled={!data.form.kabupaten_id || data.loadingRegions.kecamatan} placeholder={!data.form.kabupaten_id ? 'Pilih kabupaten/kota dahulu' : data.loadingRegions.kecamatan ? 'Memuat kecamatan…' : 'Pilih kecamatan'} searchPlaceholder="Cari kecamatan…" onValueChange={(value) => changeRegion('kecamatan', value)} />
        <AppSearchableSelect label="Desa / Kelurahan" options={selectOptions(data.regions.desa)} value={data.form.desa_id} disabled={!data.form.kecamatan_id || data.loadingRegions.desa} placeholder={!data.form.kecamatan_id ? 'Pilih kecamatan dahulu' : data.loadingRegions.desa ? 'Memuat desa/kelurahan…' : 'Pilih desa/kelurahan'} searchPlaceholder="Cari desa/kelurahan…" onValueChange={(value) => changeRegion('desa', value)} />
        <AppTextInput label="Kode pos" required value={data.form.postal_code} onChangeText={(value) => data.setField('postal_code', value.replace(/\D/g, '').slice(0, 5))} keyboardType="number-pad" density="compact" placeholder="5 digit kode pos" />
        <CompanyMapPicker latitude={data.form.latitude} longitude={data.form.longitude} onChange={(latitude, longitude) => { data.setField('latitude', latitude); data.setField('longitude', longitude); }} />
      </View>
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeading}><Text style={[styles.sectionEyebrow, { color: palette.primary }]}>PROFIL PUBLIK DAN KONTAK</Text><Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Informasi tambahan dapat diperbarui sesuai kebutuhan perusahaan.</Text></View>
        <AppTextInput label="Tagline" value={data.form.tagline} onChangeText={(value) => data.setField('tagline', value)} density="compact" />
        <AppTextInput label="Email perusahaan" value={data.form.company_email} onChangeText={(value) => data.setField('company_email', value)} keyboardType="email-address" autoCapitalize="none" density="compact" />
        <AppTextInput label="Telepon" value={data.form.no_telp} onChangeText={(value) => data.setField('no_telp', value)} keyboardType="phone-pad" density="compact" />
        <AppTextInput label="Website" value={data.form.website} onChangeText={(value) => data.setField('website', value)} autoCapitalize="none" density="compact" />
        <AppTextInput label="Instagram" value={data.form.instagram} onChangeText={(value) => data.setField('instagram', value)} autoCapitalize="none" density="compact" />
        <AppTextInput label="Facebook" value={data.form.facebook} onChangeText={(value) => data.setField('facebook', value)} autoCapitalize="none" density="compact" />
        <AppTextInput label="TikTok" value={data.form.tiktok} onChangeText={(value) => data.setField('tiktok', value)} autoCapitalize="none" density="compact" />
      </View>
    </View>
  </AppBottomSheet>
  </>;
}

function selectOptions(items: Array<{ id: string; name: string }>) { return items.map((item) => ({ value: item.id, label: item.name })); }
function resolveCompanyLogo(value?: string | null) { const logo = value?.trim(); if (!logo) return null; if (/^https?:\/\//i.test(logo)) { try { const parsed = new URL(logo); if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`; return logo; } catch { return logo; } } if (/^\/?uploads\//i.test(logo)) return `${API_ORIGIN}/${logo.replace(/^\/+/, '')}`; if (logo.startsWith('/')) return `${API_ORIGIN}${logo}`; return `${API_ORIGIN}/uploads/company-logo/${logo}`; }
function withCacheVersion(uri: string, version: number) { return version ? `${uri}${uri.includes('?') ? '&' : '?'}v=${version}` : uri; }
type ThemeTokens = ReturnType<typeof useTheme>['tokens'];
function InfoRow({ label, value, tokens }: { label: string; value?: string | null; tokens: ThemeTokens }) {
  return <View style={[styles.infoRow, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.infoLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.infoValue, { color: value ? tokens.foreground : tokens.textSoft }]}>{value || 'Belum dilengkapi'}</Text></View>;
}

const styles = StyleSheet.create({
  loading: { minHeight: 155, alignItems: 'center', justifyContent: 'center', gap: 8 },
  caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9, lineHeight: 14 }, notice: { fontSize: 9, lineHeight: 14, fontWeight: '700' },
  sticky: { gap: 8, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' },
  sheetMessage: { fontSize: 9, lineHeight: 14, marginTop: 8 },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 9, fontWeight: '800' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 11 }, logo: { width: 62, height: 62, borderRadius: 13 }, logoFallback: { alignItems: 'center', justifyContent: 'center' },
  heroCopy: { flex: 1, minWidth: 0, gap: 4 }, statusPill: { alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 7, paddingVertical: 3 }, statusText: { fontSize: 7, fontWeight: '900' },
  companyName: { fontSize: 14, lineHeight: 18, fontWeight: '900' }, infoSection: { gap: 2, paddingTop: 6 }, sectionEyebrow: { fontSize: 8, letterSpacing: 0.8, fontWeight: '900' }, sectionDescription: { fontSize: 8, lineHeight: 12 },
  infoRow: { minHeight: 42, justifyContent: 'center', gap: 2, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 6 }, infoLabel: { fontSize: 8, fontWeight: '700' }, infoValue: { fontSize: 9, lineHeight: 13, fontWeight: '600' },
  form: { gap: 12, paddingTop: 8, paddingBottom: 12 }, sectionGroup: { gap: 10 }, sectionHeading: { gap: 3, paddingTop: 3 }, onboardingInfo: { paddingHorizontal: 2 },
  logoPicker: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 7 }, logoPickerImage: { width: 42, height: 42, borderRadius: 8 }, logoPickerCopy: { flex: 1, minWidth: 0, gap: 3 }, logoPickerTitle: { fontSize: 9, fontWeight: '800' },
});
