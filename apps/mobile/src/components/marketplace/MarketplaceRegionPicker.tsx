//==================================================================
//apps\mobile\src\components\marketplace\MarketplaceRegionPicker.tsx
//==================================================================

import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppSearchableOptionList } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { fetchMarketplaceProvinces, fetchMarketplaceRegencies, type MarketplaceRegion } from '@/lib/api';
import { useTheme } from '@/theme';

type RegionOption = { id: string; name: string };
type PickerLevel = 'province' | 'regency';

type MarketplaceRegionPickerProps = {
  selectedRegion: MarketplaceRegion | null;
  onSelect: (region: MarketplaceRegion | null) => void;
};

/** Marketplace region shortcut with searchable provinces and optional regency selection. */
export function MarketplaceRegionPicker({ selectedRegion, onSelect }: MarketplaceRegionPickerProps) {
  const { palette, tokens } = useTheme();
  const [visible, setVisible] = useState(false);
  const [level, setLevel] = useState<PickerLevel>('province');
  const [province, setProvince] = useState<RegionOption | null>(null);
  const [options, setOptions] = useState<RegionOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    setLoading(true);
    setError('');
    const loadOptions = level === 'province'
      ? fetchMarketplaceProvinces()
      : province
        ? fetchMarketplaceRegencies(province.id)
        : Promise.resolve([]);
    loadOptions.then((rows) => { if (active) setOptions(rows); })
      .catch((cause) => { if (active) { setOptions([]); setError(cause instanceof Error ? cause.message : 'Wilayah gagal dimuat.'); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [level, province, reloadKey, visible]);

  const searchableOptions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    return options
      .filter((option) => !query || option.name.toLocaleLowerCase('id-ID').includes(query))
      .map((option) => ({ value: option.id, label: option.name }));
  }, [options, search]);

  const close = () => {
    setVisible(false);
    setProvince(null);
    setLevel('province');
    setSearch('');
  };

  const chooseProvince = (selected: RegionOption) => {
    onSelect({ provinceId: selected.id, provinceName: selected.name });
    close();
  };

  const open = () => {
    setOptions([]);
    setProvince(null);
    setLevel('province');
    setSearch('');
    setVisible(true);
  };

  const triggerLabel = selectedRegion?.regencyName || selectedRegion?.provinceName || 'Wilayah';
  const sheetTitle = level === 'province' ? 'Pilih Provinsi' : 'Pilih Kabupaten/Kota';
  const sheetSubtitle = level === 'province'
    ? 'Pilih Provinsi atau Kab/Kota'
    : 'Pilih Kabupaten/Kota';

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`Pilih wilayah${selectedRegion ? `, ${triggerLabel}` : ''}`} accessibilityState={{ expanded: visible }} onPress={open} style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}>
        <View style={[styles.iconWrap, { backgroundColor: tokens.primarySoft }]}>
          <Text style={[styles.icon, { color: palette.primary }]}>⌖</Text>
        </View>
        <Text numberOfLines={1} style={[styles.label, { color: tokens.foreground }]}>{triggerLabel}</Text>
      </Pressable>

      <AppBottomSheet
        visible={visible}
        onClose={close}
        title={sheetTitle}
        titleColor={palette.primary}
        subtitle={sheetSubtitle}
        scrollable
        maxHeight="84%"
        contentContainerStyle={styles.listContent}
        header={level === 'regency' ? <Pressable accessibilityRole="button" accessibilityLabel="Kembali ke pilihan provinsi" onPress={() => { setLevel('province'); setProvince(null); setSearch(''); }} style={styles.backRow}><Text style={[styles.backText, { color: palette.primary }]}>‹  Kembali ke provinsi</Text></Pressable> : undefined}
        stickyContent={<View style={styles.stickyArea}>
          {level === 'province' && <Pressable onPress={() => { onSelect(null); close(); }} style={[styles.allOption, { backgroundColor: tokens.primarySoft, borderColor: tokens.borderSoft }]}>
            <View style={[styles.optionIcon, { backgroundColor: tokens.card }]}><Text style={{ color: palette.primary, fontSize: 15 }}>◎</Text></View>
            <View style={styles.optionCopy}>
              <Text numberOfLines={1} style={[styles.optionTitle, styles.allOptionTitle, { color: palette.primary }]}>Semua Wilayah</Text>
              <Text style={[styles.optionDescription, { color: tokens.textSoft }]}>Tampilkan semua produk</Text>
            </View>
            {!selectedRegion && <Text style={[styles.selectedMark, { color: palette.primary }]}>✓</Text>}
          </Pressable>}
          {level === 'regency' && province && <Pressable onPress={() => chooseProvince(province)} style={[styles.allOption, { backgroundColor: tokens.primarySoft, borderColor: tokens.borderSoft }]}>
            <View style={[styles.optionIcon, { backgroundColor: tokens.card }]}><Text style={{ color: palette.primary, fontSize: 15 }}>⌖</Text></View>
            <View style={styles.optionCopy}>
              <Text numberOfLines={1} style={[styles.optionTitle, styles.allOptionTitle, { color: palette.primary }]}>Seluruh {province.name}</Text>
              <Text style={[styles.optionDescription, { color: tokens.textSoft }]}>Tampilkan produk dari provinsi ini</Text>
            </View>
            {selectedRegion?.provinceId === province.id && !selectedRegion.regencyId && <Text style={[styles.selectedMark, { color: palette.primary }]}>✓</Text>}
          </Pressable>}
          <AppTextInput
            value={search}
            onChangeText={setSearch}
            placeholder={level === 'province' ? 'Cari provinsi…' : 'Cari kota/kabupaten…'}
            accessibilityLabel={level === 'province' ? 'Cari provinsi' : 'Cari kota atau kabupaten'}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            density="compact"
            leading={<Text style={{ color: tokens.textSoft }}>⌕</Text>}
            trailing={search ? <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => setSearch('')} hitSlop={9}><Text style={{ color: tokens.textSoft, fontSize: 18 }}>×</Text></Pressable> : undefined}
          />
        </View>}
      >
        <View style={styles.sheetContent}>
          {loading ? <View style={styles.stateBox}><ActivityIndicator color={palette.primary} /><Text style={[styles.stateText, { color: tokens.textSoft }]}>Memuat wilayah…</Text></View>
            : error ? <View style={styles.stateBox}>
              <Text style={[styles.stateText, { color: palette.danger }]}>{error}</Text>
              <Pressable accessibilityRole="button" onPress={() => setReloadKey((key) => key + 1)} style={styles.retryButton}><Text style={[styles.retryText, { color: palette.primary }]}>Coba lagi</Text></Pressable>
            </View>
              : <AppSearchableOptionList
                key={`${visible}-${level}-${province?.id ?? 'all'}`}
                options={searchableOptions}
                density="compact"
                showSearchInput={false}
                value={level === 'province'
                  ? selectedRegion?.regencyId ? undefined : selectedRegion?.provinceId
                  : selectedRegion?.regencyId}
                searchPlaceholder={level === 'province' ? 'Cari provinsi…' : 'Cari kota/kabupaten…'}
                emptyMessage={level === 'province' ? 'Provinsi tidak ditemukan.' : 'Kota/kabupaten tidak ditemukan.'}
                onValueChange={(value, option) => {
                  const selected = { id: value, name: option.label };
                  if (level === 'province') chooseProvince(selected);
                  else if (province) {
                    onSelect({ provinceId: province.id, provinceName: province.name, regencyId: selected.id, regencyName: selected.name });
                    close();
                  }
                }}
                optionActionLabel={level === 'province' ? () => 'Pilih kota/kabupaten' : undefined}
                optionActionIcon={level === 'province' ? <Text style={[styles.cityChevron, { color: tokens.textSoft }]}>›</Text> : undefined}
                onOptionAction={level === 'province' ? (value) => {
                  const selected = options.find((option) => option.id === value);
                  if (selected) { setProvince(selected); setSearch(''); setLevel('regency'); }
                } : undefined}
              />}
        </View>
      </AppBottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  shortcut: { minWidth: 48, maxWidth: 92, alignItems: 'center', gap: 4 },
  iconWrap: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  icon: { fontSize: 20, lineHeight: 23, fontWeight: '700' },
  label: { maxWidth: 92, fontSize: 9, lineHeight: 12, fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.62 },
  backRow: { alignSelf: 'flex-start', paddingVertical: 3, paddingHorizontal: 2 },
  backText: { fontSize: 12, fontWeight: '700' },
  stickyArea: { gap: 8 },
  listContent: { paddingTop: 3 },
  sheetContent: { gap: 11 },
  allOption: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 11, paddingHorizontal: 9, paddingVertical: 5 },
  allOptionTitle: { fontSize: 11 },
  optionIcon: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  optionCopy: { flex: 1, minWidth: 0 },
  optionTitle: { fontSize: 12, fontWeight: '700' },
  optionDescription: { marginTop: 2, fontSize: 10, lineHeight: 14 },
  selectedMark: { fontSize: 16, fontWeight: '800' },
  stateBox: { minHeight: 130, alignItems: 'center', justifyContent: 'center', gap: 9 },
  stateText: { fontSize: 11, lineHeight: 17, textAlign: 'center' },
  retryButton: { paddingHorizontal: 16, paddingVertical: 8 },
  retryText: { fontSize: 12, fontWeight: '800' },
  cityChevron: { fontSize: 22, fontWeight: '400' },
});
