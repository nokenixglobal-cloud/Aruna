import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import type { AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { CompanyProfilePageFrame } from '../../components/CompanyProfilePageFrame';
import { CompanyUnitCard } from '../components/CompanyUnitCard';
import { CompanyUnitOverview } from '../components/CompanyUnitOverview';
import { CompanyUnitForm } from '../components/CompanyUnitForm';
import { useCompanyUnits } from '../hooks/useCompanyUnits';
import type { CompanyUnit } from '../types/company-unit.types';

type Filter = 'all' | 'active' | 'inactive';

export function CompanyUnitsScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useCompanyUnits(token);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<CompanyUnit | null>(null);
  const [logoAsset, setLogoAsset] = useState<AppUploadAsset | null>(null);

  const selected = data.units.find((unit) => unit.unit_uuid === selectedId) ?? null;
  const units = useMemo(() => data.units.filter((unit) =>
    (!query.trim() || `${unit.unit_name ?? ''} ${unit.slug ?? ''} ${unit.tagline ?? ''}`.toLocaleLowerCase('id-ID').includes(query.trim().toLocaleLowerCase('id-ID')))
    && (filter === 'all' || (filter === 'active' ? unit.is_active !== false : unit.is_active === false))), [data.units, filter, query]);
  const active = data.units.filter((unit) => unit.is_active !== false).length;

  const openUnit = (unit: CompanyUnit) => {
    setSelectedId(unit.unit_uuid);
    setDraft({ ...unit });
    setEditing(false);
    setLogoAsset(null);
  };
  const closeEditor = () => {
    if (data.saving) return;
    setDraft(selected ? { ...selected } : null);
    setLogoAsset(null);
    setEditing(false);
  };
  const back = () => {
    if (selectedId) {
      if (editing) closeEditor();
      else { setSelectedId(null); setDraft(null); }
      return;
    }
    router.replace('/dashboard/company/company-profile' as any);
  };

  const pickLogo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Izin foto diperlukan', 'Izinkan akses foto untuk mengganti logo unit.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.86 });
    if (result.canceled || !result.assets[0] || !selected) return;
    const asset = result.assets[0];
    const upload: AppUploadAsset = { uri: asset.uri, name: asset.fileName || `unit-logo-${Date.now()}.jpg`, mimeType: asset.mimeType, kind: 'image' };
    setLogoAsset(upload);
    const url = await data.uploadLogo(selected.unit_uuid, upload);
    if (url) {
      setDraft((current) => current ? { ...current, unit_logo: url } : current);
      setLogoAsset({ ...upload, uri: url, name: 'Logo unit' });
    }
  };

  const save = async () => {
    if (!selected || !draft) return;
    const payload: Partial<CompanyUnit> = {
      // Nama unit and bidang usaha remain fixed from setup-awal. The unit address
      // is intentionally updated with the selected map location and can be corrected.
      unit_address: optionalText(draft.unit_address),
      tagline: optionalText(draft.tagline),
      description: optionalText(draft.description),
      email: optionalText(draft.email),
      telepon: optionalText(draft.telepon),
      jam_buka: optionalText(draft.jam_buka),
      jam_tutup: optionalText(draft.jam_tutup),
      is_active: draft.is_active !== false,
      shipping_postal_code: optionalText(draft.shipping_postal_code),
      shipping_latitude: numberOrNull(draft.shipping_latitude),
      shipping_longitude: numberOrNull(draft.shipping_longitude),
      provinsi_id: optionalText(draft.provinsi_id),
      kabupaten_id: optionalText(draft.kabupaten_id),
      kecamatan_id: optionalText(draft.kecamatan_id),
      desa_id: optionalText(draft.desa_id),
      instagram: optionalText(draft.instagram),
      facebook: optionalText(draft.facebook),
      tiktok: optionalText(draft.tiktok),
    };
    if (await data.save(selected.unit_uuid, payload)) {
      setDraft((current) => current ? { ...current, ...payload } : current);
      setEditing(false);
      setLogoAsset(null);
    }
  };

  const footer = selected && !editing ? <AppStickyActionCard style={styles.sticky}>
    <View style={styles.stickyCopy}>
      <Text numberOfLines={1} style={[styles.stickyTitle, { color: tokens.foreground }]}>{selected.unit_name || 'Unit usaha'}</Text>
      <Text numberOfLines={1} style={[styles.stickyCaption, { color: tokens.textSoft }]}>Profil unit usaha</Text>
    </View>
    <AppButton title="Ubah Informasi" size="small" onPress={() => { setDraft({ ...selected }); setEditing(true); }} style={styles.editButton}>
      <View style={styles.buttonContent}><SymbolView name={{ ios: 'pencil', android: 'edit', web: 'edit' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Ubah Informasi</Text></View>
    </AppButton>
  </AppStickyActionCard> : undefined;

  return <>
    <CompanyProfilePageFrame title="Unit Usaha" subtitle={selected ? selected.unit_name || 'Profil unit' : 'Daftar unit usaha'} onBack={back} onRefresh={() => void data.reload(true)} refreshing={data.refreshing} stickyFooter={footer}>
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat unit usaha…</Text></View>
      : !selected ? <>
        {!!data.error && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.error, { color: palette.danger }]}>{data.error}</Text></AppCard>}
        <View style={styles.metrics}>
          <SummaryMetricCard label="Total unit" value={data.units.length} icon="layers" accentColor={palette.primary} />
          <SummaryMetricCard label="Aktif" value={active} icon="checkmark.circle" accentColor={palette.success} />
        </View>
        <AppTextInput value={query} onChangeText={setQuery} placeholder="Cari nama atau identitas unit…" returnKeyType="search" density="compact" leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textSoft} />} />
        <View style={styles.filters}>{(['all', 'active', 'inactive'] as const).map((key) => {
          const selectedFilter = filter === key;
          return <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: selectedFilter }} onPress={() => setFilter(key)} style={[styles.filter, { backgroundColor: selectedFilter ? tokens.primarySoft : tokens.surfaceSoft }]}>
            <Text style={[styles.filterText, { color: selectedFilter ? palette.primary : tokens.textSoft }]}>{key === 'all' ? 'Semua' : key === 'active' ? 'Aktif' : 'Nonaktif'}</Text>
          </Pressable>;
        })}</View>
        {!units.length
          ? <AppEmptyState icon={{ ios: 'storefront', android: 'storefront', web: 'storefront' }} title={data.units.length ? 'Unit tidak ditemukan' : 'Belum ada unit usaha'} description={data.units.length ? 'Ubah kata kunci atau filter untuk mencari unit.' : 'Unit usaha yang terdaftar pada perusahaan akan tampil di sini.'} />
          : <View style={styles.list}>{units.map((unit) => <CompanyUnitCard key={unit.unit_uuid} unit={unit} onPress={() => openUnit(unit)} />)}</View>}
      </>
        : <>
          {!!data.error && <AppCard padding={10} radius={8} tone="soft"><Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{data.error}</Text></AppCard>}
          <CompanyUnitOverview unit={selected} onPickLogo={() => void pickLogo()} uploadingLogo={data.saving} />
        </>}
    </CompanyProfilePageFrame>
    <AppBottomSheet visible={editing && Boolean(selected && draft)} onClose={closeEditor} title={selected ? `Profile ${selected.unit_name || 'Unit Usaha'}` : 'Profile Unit Usaha'} subtitle="Edit atau lengkapi data tambahan" subtitleNumberOfLines={1} scrollable maxHeight="94%" sheetStyle={styles.sheet} contentContainerStyle={styles.sheetBody} stickyFooter={<AppFormActions onCancel={closeEditor} onSubmit={() => void save()} cancelDisabled={data.saving} submitting={data.saving} style={styles.sheetActions} />}>
      {!!data.error && <Text accessibilityRole="alert" style={[styles.sheetError, { color: palette.danger }]}>{data.error}</Text>}
      {selected && draft && <CompanyUnitForm value={draft} unitId={selected.unit_uuid} token={token} logoAsset={logoAsset} onChange={(key, value) => setDraft((current) => current ? { ...current, [key]: value } : current)} onPickLogo={() => void pickLogo()} uploading={data.saving} />}
    </AppBottomSheet>
  </>;
}

function optionalText(value?: string | null) { return value?.trim() || null; }
function numberOrNull(value?: number | string | null) { if (value == null || String(value).trim() === '') return null; const number = Number(value); return Number.isFinite(number) ? number : null; }

const styles = StyleSheet.create({
  sheet: { paddingHorizontal: 14, borderTopLeftRadius: 17, borderTopRightRadius: 17 }, sheetBody: { paddingTop: 8, paddingBottom: 20 },
  loading: { minHeight: 145, alignItems: 'center', justifyContent: 'center', gap: 8 },
  caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9, lineHeight: 14 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  filters: { flexDirection: 'row', alignSelf: 'flex-start', gap: 4, padding: 3, borderRadius: 8, backgroundColor: 'rgba(127,127,127,0.08)' },
  filter: { minHeight: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 6, paddingHorizontal: 9 }, filterText: { fontSize: 8, fontWeight: '800' },
  list: { gap: 7 },
  sticky: { gap: 8, paddingHorizontal: 7 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyCaption: { fontSize: 7, lineHeight: 10 },
  sheetActions: { paddingTop: 10, paddingBottom: 2 }, editButton: { minHeight: 37, paddingHorizontal: 9 },
  actionText: { fontSize: 9, lineHeight: 12 }, sheetError: { fontSize: 9, lineHeight: 14, paddingTop: 8 },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 5 }, buttonText: { fontSize: 9, fontWeight: '800' },
});
