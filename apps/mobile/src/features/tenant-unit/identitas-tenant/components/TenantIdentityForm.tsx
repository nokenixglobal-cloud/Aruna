import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { SymbolView } from 'expo-symbols';
import { AppMapPicker } from '@/components/ui/common/AppMapPicker';
import { AppSearchableSelect, type AppSelectOption } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import { API_ORIGIN } from '@/lib/api';
import type { TenantIdentityFormValues, TenantRegion, TenantRegionLevel } from '../types/tenant-identity.types';

type Props = {
  value: TenantIdentityFormValues;
  onChange: <K extends keyof TenantIdentityFormValues>(key: K, value: TenantIdentityFormValues[K]) => void;
  regions: Record<TenantRegionLevel, TenantRegion[]>;
  loadingRegions: Record<TenantRegionLevel, boolean>;
  uploading: boolean;
  onPickLogo: () => void;
};

export function TenantIdentityForm({ value, onChange, regions, loadingRegions, uploading, onPickLogo }: Props) {
  const { palette, tokens } = useTheme();
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUri = resolveTenantLogoUrl(value.logo_url);

  useEffect(() => setLogoFailed(false), [logoUri]);

  const updateRegion = (level: TenantRegionLevel, id: string) => {
    const selected = regions[level].find((item) => item.id === id);
    if (level === 'provinsi') {
      onChange('provinsi_id', id || null); onChange('provinsi_name', selected?.name ?? null);
      onChange('kabupaten_id', null); onChange('kabupaten_name', null);
      onChange('kecamatan_id', null); onChange('kecamatan_name', null);
      onChange('desa_id', null); onChange('desa_name', null);
    } else if (level === 'kabupaten') {
      onChange('kabupaten_id', id || null); onChange('kabupaten_name', selected?.name ?? null);
      onChange('kecamatan_id', null); onChange('kecamatan_name', null);
      onChange('desa_id', null); onChange('desa_name', null);
    } else if (level === 'kecamatan') {
      onChange('kecamatan_id', id || null); onChange('kecamatan_name', selected?.name ?? null);
      onChange('desa_id', null); onChange('desa_name', null);
    } else {
      onChange('desa_id', id || null); onChange('desa_name', selected?.name ?? null);
    }
  };

  const coordinate = (input?: number | string | null) => {
    if (input == null || String(input).trim() === '') return null;
    const parsed = Number(input);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const sectorName = value.sector_name?.trim() || 'Belum ditentukan';

  return <View style={styles.form}>
    <View style={[styles.profileSummary, { borderBottomColor: tokens.borderSoft }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={uploading ? 'Mengunggah logo toko' : 'Ganti logo toko'}
        accessibilityState={{ disabled: uploading }}
        disabled={uploading}
        onPress={onPickLogo}
        style={({ pressed }) => [styles.logoButton, { opacity: uploading ? 0.65 : pressed ? 0.76 : 1 }]}
      >
        {logoUri && !logoFailed
          ? <Image source={{ uri: logoUri }} resizeMode="contain" onError={() => setLogoFailed(true)} style={[styles.logo, { backgroundColor: tokens.surfaceSoft }]} />
          : <View style={[styles.logo, styles.logoFallback, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }} size={20} tintColor={palette.primary} /></View>}
        <View style={[styles.logoBadge, { backgroundColor: tokens.card, borderColor: tokens.borderSoft }]}>
          {uploading ? <ActivityIndicator size="small" color={palette.primary} /> : <SymbolView name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }} size={10} tintColor={palette.primary} />}
        </View>
      </Pressable>
      <View style={styles.profileCopy}>
        <Text numberOfLines={1} style={[styles.profileName, { color: tokens.foreground }]}>{value.name || 'Nama toko'}</Text>
        <View style={styles.sectorLine}>
          <SymbolView name={{ ios: 'square.grid.2x2', android: 'category', web: 'category' }} size={12} tintColor={palette.primary} />
          <Text numberOfLines={2} style={[styles.sectorText, { color: tokens.textSoft }]}>{sectorName}</Text>
          <Text style={[styles.fixedText, { color: palette.primary }]}>Tetap</Text>
        </View>
      </View>
    </View>

    <Section icon="storefront" androidIcon="storefront" title="Informasi toko">
      <AppTextInput label="Nama toko" labelStyle={styles.fieldLabel} required value={value.name ?? ''} onChangeText={(text) => onChange('name', text)} placeholder="Masukkan nama toko" maxLength={200} density="compact" />
      <AppTextInput label="Tagline" labelStyle={styles.fieldLabel} value={value.tagline ?? ''} onChangeText={(text) => onChange('tagline', text)} placeholder="Slogan singkat toko" maxLength={255} density="compact" />
      <AppTextArea label="Deskripsi toko" labelStyle={styles.fieldLabel} value={value.description ?? ''} onChangeText={(text) => onChange('description', text)} placeholder="Ceritakan singkat tentang toko Anda" minHeight={76} />
    </Section>

    <Section icon="phone" androidIcon="call" title="Kontak dan operasional">
      <AppTextInput label="No. HP toko" labelStyle={styles.fieldLabel} value={value.telepon ?? ''} onChangeText={(text) => onChange('telepon', text)} placeholder="Nomor HP yang dapat dihubungi" keyboardType="phone-pad" density="compact" />
      <AppTextInput label="Email toko" labelStyle={styles.fieldLabel} value={value.email ?? ''} onChangeText={(text) => onChange('email', text)} placeholder="nama@toko.id" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} density="compact" />
      <View style={styles.pair}>
        <View style={styles.pairItem}><AppTextInput label="Jam buka" labelStyle={styles.fieldLabel} value={String(value.jam_buka ?? '').slice(0, 5)} onChangeText={(text) => onChange('jam_buka', formatTimeInput(text))} placeholder="08:00" keyboardType="numbers-and-punctuation" maxLength={5} density="compact" /></View>
        <View style={styles.pairItem}><AppTextInput label="Jam tutup" labelStyle={styles.fieldLabel} value={String(value.jam_tutup ?? '').slice(0, 5)} onChangeText={(text) => onChange('jam_tutup', formatTimeInput(text))} placeholder="17:00" keyboardType="numbers-and-punctuation" maxLength={5} density="compact" /></View>
      </View>
    </Section>

    <Section icon="mappin.and.ellipse" androidIcon="location_on" title="Alamat usaha dan pickup">
      <AppTextArea label="Alamat lengkap" labelStyle={styles.fieldLabel} value={value.alamat_detail ?? ''} onChangeText={(text) => onChange('alamat_detail', text)} placeholder="Nama jalan, nomor, RT/RW, atau patokan" minHeight={64} />
      <RegionSelect label="Provinsi" level="provinsi" value={value.provinsi_id} regions={regions} loading={loadingRegions} onChange={updateRegion} />
      <RegionSelect label="Kabupaten / Kota" level="kabupaten" value={value.kabupaten_id} regions={regions} loading={loadingRegions} disabled={!value.provinsi_id} onChange={updateRegion} />
      <RegionSelect label="Kecamatan" level="kecamatan" value={value.kecamatan_id} regions={regions} loading={loadingRegions} disabled={!value.kabupaten_id} onChange={updateRegion} />
      <RegionSelect label="Desa / Kelurahan" level="desa" value={value.desa_id} regions={regions} loading={loadingRegions} disabled={!value.kecamatan_id} onChange={updateRegion} />
      <AppTextInput label="Kode pos" labelStyle={styles.fieldLabel} value={value.shipping_postal_code ?? ''} onChangeText={(text) => onChange('shipping_postal_code', text.replace(/\D/g, '').slice(0, 10))} placeholder="Masukkan kode pos" keyboardType="number-pad" maxLength={10} density="compact" />
      <View style={styles.mapHeading}>
        <View style={[styles.smallIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'map.fill', android: 'map', web: 'map' }} size={14} tintColor={palette.primary} /></View>
        <View style={styles.mapHeadingCopy}>
          <Text style={[styles.mapTitle, { color: tokens.foreground }]}>Titik lokasi pickup</Text>
          <Text style={[styles.caption, { color: tokens.textSoft }]}>Ketuk peta atau geser pin ke lokasi toko.</Text>
        </View>
      </View>
      <AppMapPicker
        latitude={coordinate(value.shipping_latitude)}
        longitude={coordinate(value.shipping_longitude)}
        accessibilityLabel="Pilih titik lokasi pickup toko pada peta Google"
        emptyHint="Ketuk peta atau geser pin ke titik pickup toko."
        onChange={(latitude, longitude) => { onChange('shipping_latitude', latitude); onChange('shipping_longitude', longitude); }}
      />
    </Section>

    <Section icon="bubble.left.and.bubble.right" androidIcon="share" title="Media sosial">
      <AppTextInput label="Instagram" labelStyle={styles.fieldLabel} value={value.instagram ?? ''} onChangeText={(text) => onChange('instagram', text)} placeholder="@akun_toko" autoCapitalize="none" density="compact" />
      <AppTextInput label="Facebook" labelStyle={styles.fieldLabel} value={value.facebook ?? ''} onChangeText={(text) => onChange('facebook', text)} placeholder="Nama atau tautan halaman" autoCapitalize="none" density="compact" />
      <AppTextInput label="TikTok" labelStyle={styles.fieldLabel} value={value.tiktok ?? ''} onChangeText={(text) => onChange('tiktok', text)} placeholder="@akun_toko" autoCapitalize="none" density="compact" />
    </Section>
  </View>;
}

function Section({ icon, androidIcon, title, children }: { icon: string; androidIcon: string; title: string; children: ReactNode }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.section}>
    <View style={styles.sectionHeading}>
      <View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: icon as any, android: androidIcon as any, web: androidIcon as any }} size={15} tintColor={palette.primary} /></View>
      <Text style={[styles.sectionTitle, { color: palette.primary }]}>{title}</Text>
    </View>
    <View style={styles.fields}>{children}</View>
  </View>;
}

function RegionSelect({ label, level, value, regions, loading, disabled, onChange }: {
  label: string;
  level: TenantRegionLevel;
  value?: string | null;
  regions: Record<TenantRegionLevel, TenantRegion[]>;
  loading: Record<TenantRegionLevel, boolean>;
  disabled?: boolean;
  onChange: (level: TenantRegionLevel, id: string) => void;
}) {
  const placeholder = disabled ? 'Pilih wilayah sebelumnya dahulu' : loading[level] ? `Memuat ${label.toLowerCase()}…` : `Pilih ${label.toLowerCase()}`;
  return <AppSearchableSelect label={label} labelStyle={styles.fieldLabel} placeholder={placeholder} searchPlaceholder={`Cari ${label.toLowerCase()}…`} emptyMessage={`${label} tidak ditemukan.`} options={regions[level].map((region): AppSelectOption => ({ value: region.id, label: region.name }))} value={value} disabled={Boolean(disabled || loading[level])} onValueChange={(id) => onChange(level, id)} />;
}

function resolveTenantLogoUrl(value?: string | null) {
  const url = value?.trim();
  if (!url) return null;
  if (/^data:/i.test(url)) return url;
  if (/^https?:\/\//i.test(url)) {
    try {
      const parsed = new URL(url);
      if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
      return url;
    } catch { return url; }
  }
  return `${API_ORIGIN}/${url.replace(/^\/+/, '')}`;
}

function formatTimeInput(input: string) {
  const digits = input.replace(/\D/g, '').slice(0, 4);
  let hours = digits.slice(0, 2);
  let minutes = digits.slice(2, 4);
  if (hours.length === 1 && Number(hours) > 2) hours = '';
  if (hours.length === 2 && Number(hours) > 24) hours = hours.slice(0, 1);
  if (minutes.length && Number(minutes[0]) > (hours === '24' ? 0 : 5)) minutes = '';
  if (hours === '24') minutes = minutes.replace(/[^0]/g, '').slice(0, 2);
  return hours.length === 2 && minutes.length ? `${hours}:${minutes}` : hours;
}

const styles = StyleSheet.create({
  form: { gap: 17 },
  profileSummary: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 11, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  logoButton: { width: 50, height: 50, position: 'relative' },
  logo: { width: 48, height: 48, borderRadius: 12 },
  logoFallback: { alignItems: 'center', justifyContent: 'center' },
  logoBadge: { position: 'absolute', right: -1, bottom: -1, width: 19, height: 19, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  profileCopy: { flex: 1, minWidth: 0, gap: 5 },
  profileName: { fontSize: 12, lineHeight: 16, fontWeight: '900' },
  sectorLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  sectorText: { flex: 1, fontSize: 9, lineHeight: 13 },
  fixedText: { fontSize: 8, fontWeight: '800' },
  section: { gap: 10 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 2 },
  sectionIcon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  sectionTitle: { fontSize: 11, fontWeight: '900' },
  fields: { gap: 11 },
  fieldLabel: { fontSize: 9, lineHeight: 12 },
  pair: { flexDirection: 'row', gap: 8 },
  pairItem: { flex: 1, minWidth: 0 },
  mapHeading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingTop: 2 },
  smallIcon: { width: 25, height: 25, alignItems: 'center', justifyContent: 'center', borderRadius: 7 },
  mapHeadingCopy: { flex: 1, gap: 2 },
  mapTitle: { fontSize: 10, fontWeight: '800' },
  caption: { fontSize: 8, lineHeight: 12 },
});
