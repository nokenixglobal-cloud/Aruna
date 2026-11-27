import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppSearchableSelect, type AppSelectOption } from '@/components/ui/forms/AppSearchableSelect';
import { AppCheckbox } from '@/components/ui/forms/AppCheckbox';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import type { AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import { useTheme } from '@/theme';
import { fetchCompanyUnitRegions, reverseGeocodeCompanyUnit } from '../services/company-units.service';
import type { CompanyUnit, CompanyUnitRegion, CompanyUnitRegionLevel } from '../types/company-unit.types';
import { getCompanyUnitSectorName } from '../utils/company-unit-formatters';
import { CompanyUnitMapPicker } from './CompanyUnitMapPicker';

type Props = {
  value: CompanyUnit;
  unitId: string;
  token: string | null;
  logoAsset: AppUploadAsset | null;
  onChange: <K extends keyof CompanyUnit>(key: K, value: CompanyUnit[K]) => void;
  onPickLogo: () => void;
  uploading: boolean;
};

export function CompanyUnitForm({ value, unitId, token, logoAsset, onChange, onPickLogo, uploading }: Props) {
  const { palette, tokens } = useTheme();
  const [regions, setRegions] = useState<Record<CompanyUnitRegionLevel, CompanyUnitRegion[]>>({ provinsi: [], kabupaten: [], kecamatan: [], desa: [] });
  const [loadingRegions, setLoadingRegions] = useState<Record<CompanyUnitRegionLevel, boolean>>({ provinsi: false, kabupaten: false, kecamatan: false, desa: false });
  const [lookingUpAddress, setLookingUpAddress] = useState(false);
  const [addressLookupMessage, setAddressLookupMessage] = useState('');
  const lookupSequence = useRef(0);
  const logoUri = logoAsset?.uri || value.unit_logo;
  const sectorName = getCompanyUnitSectorName(value.bidang_usaha);

  useEffect(() => { void loadRegions('provinsi'); }, [token]);
  useEffect(() => { void loadRegions('kabupaten', value.provinsi_id); }, [token, value.provinsi_id]);
  useEffect(() => { void loadRegions('kecamatan', value.kabupaten_id); }, [token, value.kabupaten_id]);
  useEffect(() => { void loadRegions('desa', value.kecamatan_id); }, [token, value.kecamatan_id]);

  async function loadRegions(level: CompanyUnitRegionLevel, parentId?: string | null) {
    setLoadingRegions((current) => ({ ...current, [level]: true }));
    try { const items = await fetchCompanyUnitRegions(token, level, parentId); setRegions((current) => ({ ...current, [level]: items })); }
    catch { setRegions((current) => ({ ...current, [level]: [] })); }
    finally { setLoadingRegions((current) => ({ ...current, [level]: false })); }
  }

  const updateRegion = (level: CompanyUnitRegionLevel, id: string) => {
    const selected = regions[level].find((item) => item.id === id);
    if (level === 'provinsi') {
      onChange('provinsi_id', id || null); onChange('provinsi_name', selected?.name ?? null);
      onChange('kabupaten_id', null); onChange('kabupaten_name', null); onChange('kecamatan_id', null); onChange('kecamatan_name', null); onChange('desa_id', null); onChange('desa_name', null);
    } else if (level === 'kabupaten') {
      onChange('kabupaten_id', id || null); onChange('kabupaten_name', selected?.name ?? null);
      onChange('kecamatan_id', null); onChange('kecamatan_name', null); onChange('desa_id', null); onChange('desa_name', null);
    } else if (level === 'kecamatan') {
      onChange('kecamatan_id', id || null); onChange('kecamatan_name', selected?.name ?? null); onChange('desa_id', null); onChange('desa_name', null);
    } else { onChange('desa_id', id || null); onChange('desa_name', selected?.name ?? null); }
  };

  const chooseMapPoint = async (latitude: number, longitude: number) => {
    const sequence = ++lookupSequence.current;
    setAddressLookupMessage('');
    onChange('shipping_latitude', latitude);
    onChange('shipping_longitude', longitude);
    if (!token) return;
    setLookingUpAddress(true);
    try {
      const result = await reverseGeocodeCompanyUnit(token, unitId, latitude, longitude);
      if (sequence !== lookupSequence.current) return;
      if (!result.formatted_address) {
        setAddressLookupMessage('Alamat tidak ditemukan. Anda bisa mengisi alamat dan wilayah sendiri.');
        return;
      }
      onChange('unit_address', result.formatted_address);
      if (result.components.postal_code) onChange('shipping_postal_code', result.components.postal_code);
      const province = await matchRegion('provinsi', null, result.components.province);
      const kabupaten = await matchRegion('kabupaten', province?.id, result.components.kabupaten);
      const kecamatan = await matchRegion('kecamatan', kabupaten?.id, result.components.kecamatan);
      const desa = await matchRegion('desa', kecamatan?.id, result.components.desa);
      if (sequence !== lookupSequence.current) return;
      onChange('provinsi_id', province?.id ?? null); onChange('provinsi_name', province?.name ?? null);
      onChange('kabupaten_id', kabupaten?.id ?? null); onChange('kabupaten_name', kabupaten?.name ?? null);
      onChange('kecamatan_id', kecamatan?.id ?? null); onChange('kecamatan_name', kecamatan?.name ?? null);
      onChange('desa_id', desa?.id ?? null); onChange('desa_name', desa?.name ?? null);
      setAddressLookupMessage('Alamat dan wilayah terisi dari titik peta. Silakan koreksi jika perlu.');
    } catch (cause) {
      if (sequence === lookupSequence.current) {
        setAddressLookupMessage(cause instanceof Error ? cause.message : 'Alamat otomatis belum tersedia. Anda bisa mengisinya sendiri.');
      }
    } finally { if (sequence === lookupSequence.current) setLookingUpAddress(false); }
  };

  async function matchRegion(level: CompanyUnitRegionLevel, parentId: string | null | undefined, name: string | null) {
    if (!name || (level !== 'provinsi' && !parentId)) return null;
    setLoadingRegions((current) => ({ ...current, [level]: true }));
    try {
      const options = await fetchCompanyUnitRegions(token, level, parentId);
      setRegions((current) => ({ ...current, [level]: options }));
      const normalized = normalizeRegion(name);
      return options.find((item) => normalizeRegion(item.name) === normalized) ?? null;
    } finally { setLoadingRegions((current) => ({ ...current, [level]: false })); }
  }

  return <>
    <View style={styles.groupHeading}>
      <Text numberOfLines={1} style={[styles.eyebrow, { color: palette.primary }]}>PROFILE {value.unit_name?.toLocaleUpperCase('id-ID') || 'UNIT USAHA'}</Text>
    </View>
    <View style={[styles.profileSummary, { borderBottomColor: tokens.borderSoft }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={uploading ? 'Mengunggah logo unit' : 'Ketuk logo untuk mengganti logo unit'}
        disabled={uploading}
        onPress={onPickLogo}
        style={({ pressed }) => [styles.profileLogoButton, { opacity: uploading ? 0.7 : pressed ? 0.78 : 1 }]}
      >
        {logoUri
          ? <Image source={{ uri: logoUri }} resizeMode="contain" style={[styles.profileLogo, { backgroundColor: tokens.surfaceSoft }]} />
          : <View style={[styles.profileLogo, styles.logoFallback, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }} size={20} tintColor={palette.primary} /></View>}
        <View style={[styles.profileLogoBadge, { backgroundColor: tokens.card, borderColor: tokens.borderSoft }]}>
          {uploading ? <ActivityIndicator size="small" color={palette.primary} /> : <SymbolView name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }} size={10} tintColor={palette.primary} />}
        </View>
      </Pressable>
      <View style={styles.profileIdentity}>
        <Text style={[styles.profileName, { color: tokens.foreground }]}>{value.unit_name || 'Unit usaha'}</Text>
        <Text style={[styles.profileSector, { color: tokens.textSoft }]}>{sectorName || 'Bidang usaha dari setup awal'}</Text>
      </View>
    </View>
    <View style={styles.group}>
      <AppTextInput label="Tagline" labelStyle={styles.fieldLabel} value={value.tagline ?? ''} onChangeText={(text) => onChange('tagline', text)} placeholder="Slogan singkat unit usaha" maxLength={180} density="compact" />
      <AppTextArea label="Deskripsi" labelStyle={styles.fieldLabel} value={value.description ?? ''} onChangeText={(text) => onChange('description', text)} placeholder="Jelaskan singkat tentang unit usaha" minHeight={76} />
      <AppTextInput label="Telepon" labelStyle={styles.fieldLabel} value={value.telepon ?? ''} onChangeText={(text) => onChange('telepon', text)} placeholder="Nomor telepon unit" keyboardType="phone-pad" density="compact" />
      <AppTextInput label="Email" labelStyle={styles.fieldLabel} value={value.email ?? ''} onChangeText={(text) => onChange('email', text)} placeholder="nama@usaha.id" keyboardType="email-address" autoCapitalize="none" density="compact" />
      <View style={styles.pair}>
        <View style={styles.pairItem}><AppTextInput label="Jam buka" labelStyle={styles.fieldLabel} value={String(value.jam_buka ?? '').slice(0, 5)} onChangeText={(text) => onChange('jam_buka', formatTimeInput(text))} placeholder="10:20" keyboardType="numbers-and-punctuation" maxLength={5} density="compact" /></View>
        <View style={styles.pairItem}><AppTextInput label="Jam tutup" labelStyle={styles.fieldLabel} value={String(value.jam_tutup ?? '').slice(0, 5)} onChangeText={(text) => onChange('jam_tutup', formatTimeInput(text))} placeholder="17:00" keyboardType="numbers-and-punctuation" maxLength={5} density="compact" /></View>
      </View>
      <AppCheckbox
        checked={value.is_active !== false}
        onChange={(checked) => onChange('is_active', checked)}
        label={
          <View style={styles.statusCopy}>
            <Text style={[styles.statusTitle, { color: tokens.foreground }]}>{value.is_active === false ? 'Unit Usaha Nonaktif' : 'Unit Usaha Aktif'}</Text>
            <Text style={[styles.caption, { color: tokens.textSoft }]}>{value.is_active === false ? 'Unit usaha ini tidak dapat ditampilkan.' : 'Unit usaha ini dapat ditampilkan.'}</Text>
          </View>
        }
        style={[styles.statusBanner, { backgroundColor: tokens.surfaceSoft, borderColor: value.is_active === false ? tokens.borderSoft : palette.success }]}
      />
    </View>

    <View style={styles.groupHeading}>
      <Text style={[styles.eyebrow, { color: palette.primary }]}>ALAMAT PICKUP DAN PETA</Text>
    </View>
    <View style={styles.group}>
      <AppTextArea label="Alamat unit usaha" labelStyle={styles.fieldLabel} value={value.unit_address ?? ''} onChangeText={(text) => onChange('unit_address', text)} placeholder="Alamat mengikuti titik peta; Anda dapat mengoreksinya" minHeight={64} />
      <AppSearchableSelect label="Provinsi" labelStyle={styles.fieldLabel} placeholder={loadingRegions.provinsi ? 'Memuat provinsi…' : 'Pilih provinsi'} searchPlaceholder="Cari provinsi…" emptyMessage="Provinsi tidak ditemukan." options={selectOptions(regions.provinsi)} value={value.provinsi_id} onValueChange={(id) => updateRegion('provinsi', id)} />
      <AppSearchableSelect label="Kabupaten / Kota" labelStyle={styles.fieldLabel} placeholder={!value.provinsi_id ? 'Pilih provinsi dahulu' : loadingRegions.kabupaten ? 'Memuat kabupaten/kota…' : 'Pilih kabupaten/kota'} searchPlaceholder="Cari kabupaten/kota…" emptyMessage="Kabupaten/kota tidak ditemukan." options={selectOptions(regions.kabupaten)} value={value.kabupaten_id} disabled={!value.provinsi_id || loadingRegions.kabupaten} onValueChange={(id) => updateRegion('kabupaten', id)} />
      <AppSearchableSelect label="Kecamatan" labelStyle={styles.fieldLabel} placeholder={!value.kabupaten_id ? 'Pilih kabupaten/kota dahulu' : loadingRegions.kecamatan ? 'Memuat kecamatan…' : 'Pilih kecamatan'} searchPlaceholder="Cari kecamatan…" emptyMessage="Kecamatan tidak ditemukan." options={selectOptions(regions.kecamatan)} value={value.kecamatan_id} disabled={!value.kabupaten_id || loadingRegions.kecamatan} onValueChange={(id) => updateRegion('kecamatan', id)} />
      <AppSearchableSelect label="Desa / Kelurahan" labelStyle={styles.fieldLabel} placeholder={!value.kecamatan_id ? 'Pilih kecamatan dahulu' : loadingRegions.desa ? 'Memuat desa/kelurahan…' : 'Pilih desa/kelurahan'} searchPlaceholder="Cari desa/kelurahan…" emptyMessage="Desa/kelurahan tidak ditemukan." options={selectOptions(regions.desa)} value={value.desa_id} disabled={!value.kecamatan_id || loadingRegions.desa} onValueChange={(id) => updateRegion('desa', id)} />
      <AppTextInput label="Kode pos pickup" labelStyle={styles.fieldLabel} value={value.shipping_postal_code ?? ''} onChangeText={(text) => onChange('shipping_postal_code', text.replace(/\D/g, '').slice(0, 10))} placeholder="Kode pos" keyboardType="number-pad" maxLength={10} density="compact" />
      <CompanyUnitMapPicker latitude={value.shipping_latitude} longitude={value.shipping_longitude} onChange={(latitude, longitude) => void chooseMapPoint(latitude, longitude)} />
      {!!addressLookupMessage && <Text style={[styles.caption, { color: lookingUpAddress ? tokens.textSoft : palette.primary }]}>{addressLookupMessage}</Text>}
      {lookingUpAddress && <View style={styles.lookupLoading}><ActivityIndicator size="small" color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Mencari alamat…</Text></View>}
      <View style={styles.pair}>
        <View style={styles.pairItem}><AppTextInput label="Latitude" labelStyle={styles.fieldLabel} value={value.shipping_latitude == null ? '' : String(value.shipping_latitude)} onChangeText={(text) => onChange('shipping_latitude', text)} keyboardType="numbers-and-punctuation" density="compact" /></View>
        <View style={styles.pairItem}><AppTextInput label="Longitude" labelStyle={styles.fieldLabel} value={value.shipping_longitude == null ? '' : String(value.shipping_longitude)} onChangeText={(text) => onChange('shipping_longitude', text)} keyboardType="numbers-and-punctuation" density="compact" /></View>
      </View>
    </View>

    <View style={styles.groupHeading}>
      <Text style={[styles.eyebrow, { color: palette.primary }]}>MEDIA SOSIAL</Text>
    </View>
    <View style={styles.group}>
      <AppTextInput label="Instagram" labelStyle={styles.fieldLabel} value={value.instagram ?? ''} onChangeText={(text) => onChange('instagram', text)} placeholder="@namaakun" autoCapitalize="none" density="compact" />
      <AppTextInput label="Facebook" labelStyle={styles.fieldLabel} value={value.facebook ?? ''} onChangeText={(text) => onChange('facebook', text)} placeholder="Tautan atau nama akun" autoCapitalize="none" density="compact" />
      <AppTextInput label="TikTok" labelStyle={styles.fieldLabel} value={value.tiktok ?? ''} onChangeText={(text) => onChange('tiktok', text)} placeholder="@namaakun" autoCapitalize="none" density="compact" />
    </View>
  </>;
}

function selectOptions(items: CompanyUnitRegion[]): AppSelectOption[] { return items.map((item) => ({ value: item.id, label: item.name })); }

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

function normalizeRegion(value: string) {
  let normalized = value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('id-ID');
  normalized = normalized.replace(/^(kabupaten administrasi|kabupaten|kab\.?|kota administrasi|kota|kec\.?|kecamatan|desa|kelurahan)\s+/i, '');
  normalized = normalized.replace(/[^a-z0-9]/g, '');
  if (normalized === 'daerahkhususibukotajakarta' || normalized === 'jakarta') return 'dkijakarta';
  if (normalized === 'daerahistimewayogyakarta' || normalized === 'yogyakarta') return 'diyogyakarta';
  return normalized;
}

const styles = StyleSheet.create({
  fieldLabel: { fontSize: 10, lineHeight: 14 },
  caption: { fontSize: 9, lineHeight: 13 },
  groupHeading: { gap: 3, paddingTop: 9, paddingBottom: 2 },
  eyebrow: { fontSize: 9, letterSpacing: 0.7, fontWeight: '900' },
  profileSummary: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 11, paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  profileLogoButton: { width: 50, height: 50, position: 'relative' },
  profileLogo: { width: 48, height: 48, borderRadius: 12 },
  logoFallback: { alignItems: 'center', justifyContent: 'center' },
  profileLogoBadge: { position: 'absolute', right: -1, bottom: -1, width: 19, height: 19, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  profileIdentity: { flex: 1, minWidth: 0, gap: 3 },
  profileName: { fontSize: 12, lineHeight: 16, fontWeight: '900' },
  profileSector: { fontSize: 9, lineHeight: 13 },
  group: { gap: 12 },
  statusBanner: { minHeight: 58, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 12 },
  statusCopy: { flex: 1, minWidth: 0, gap: 3 },
  statusTitle: { fontSize: 10, lineHeight: 14, fontWeight: '800' },
  lookupLoading: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pair: { flexDirection: 'row', gap: 8 },
  pairItem: { flex: 1, minWidth: 0 },
});
