//========================================================================
//apps\mobile\src\components\marketplace\MarketplaceFeatureQuickAccess.tsx
//========================================================================

import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppSearchableOptionList } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import {
  fetchMarketplaceBrands,
  fetchMarketplaceCategories,
  fetchMarketplaceProductTypes,
  fetchPublicMarketplaceEvents,
  getMarketplaceWebUrl,
  type MarketplaceBrand,
  type MarketplaceCategory,
  type MarketplaceProductType,
  type MarketplaceRegion,
} from '@/lib/api';
import { MarketplaceRegionPicker } from '@/components/marketplace/MarketplaceRegionPicker';
import { useTheme } from '@/theme';

type SelectionMode = 'brand' | 'category' | null;

type MarketplaceFeatureQuickAccessProps = {
  isLoggedIn: boolean;
  selectedRegion: MarketplaceRegion | null;
  selectedBrand: MarketplaceBrand | null;
  selectedCategory: MarketplaceCategory | null;
  selectedType: MarketplaceProductType | null;
  canAccessRFQCenter: boolean;
  onRegionSelect: (region: MarketplaceRegion | null) => void;
  onBrandSelect: (brand: MarketplaceBrand | null) => void;
  onCategorySelect: (category: MarketplaceCategory | null) => void;
  onTypeSelect: (type: MarketplaceProductType | null) => void;
};

export function MarketplaceFeatureQuickAccess({
  isLoggedIn,
  selectedRegion,
  selectedBrand,
  selectedCategory,
  selectedType,
  canAccessRFQCenter,
  onRegionSelect,
  onBrandSelect,
  onCategorySelect,
  onTypeSelect,
}: MarketplaceFeatureQuickAccessProps) {
  const { palette, tokens } = useTheme();
  const [mode, setMode] = useState<SelectionMode>(null);
  const [options, setOptions] = useState<Array<MarketplaceBrand | MarketplaceCategory | MarketplaceProductType>>([]);
  const [activeCategory, setActiveCategory] = useState<MarketplaceCategory | null>(null);
  const [hasEvents, setHasEvents] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!mode) return;
    let active = true;
    setLoading(true);
    setError('');
    const load = mode === 'brand'
      ? fetchMarketplaceBrands()
      : mode === 'category'
        ? activeCategory
          ? fetchMarketplaceProductTypes(activeCategory.id)
          : fetchMarketplaceCategories()
        : Promise.resolve([]);
    load.then((rows) => { if (active) setOptions(rows); })
      .catch((cause) => { if (active) { setOptions([]); setError(cause instanceof Error ? cause.message : 'Pilihan gagal dimuat.'); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [activeCategory, mode]);

  const searchableOptions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    return options
      .filter((option) => !query || option.name.toLocaleLowerCase('id-ID').includes(query))
      .map((option) => ({ value: String(option.id), label: option.name }));
  }, [options, search]);

  useEffect(() => {
    if (!isLoggedIn) {
      setHasEvents(false);
      setMode(null);
      setActiveCategory(null);
      return;
    }
    let active = true;
    fetchPublicMarketplaceEvents().then((events) => {
      if (active) setHasEvents(events.length > 0);
    }).catch(() => {
      if (active) setHasEvents(false);
    });
    return () => { active = false; };
  }, [isLoggedIn]);

  const close = () => {
    setMode(null);
    setActiveCategory(null);
    setOptions([]);
    setError('');
    setSearch('');
  };

  const openWebPage = async (path: string) => {
    try { await openBrowserAsync(getMarketplaceWebUrl(path)); }
    catch { /* Keep the marketplace screen available if the browser cannot open. */ }
  };

  const features = [
    { label: selectedBrand?.name || 'Brand', glyph: '◇', onPress: () => { setSearch(''); setMode('brand'); } },
    { label: selectedType?.name || selectedCategory?.name || 'Kategori', glyph: '▦', onPress: () => { setSearch(''); setActiveCategory(null); setMode('category'); } },
    ...(hasEvents ? [{ label: 'Event', glyph: '◷', onPress: () => { void openWebPage('event'); } }] : []),
    ...(canAccessRFQCenter ? [{ label: 'RFQ', glyph: '▤', onPress: () => { void openWebPage('rfq-center'); } }] : []),
  ];

  const title = mode === 'brand'
    ? 'Pilih Brand'
    : activeCategory ? 'Pilih Jenis Produk' : 'Pilih Kategori';
  const subtitle = mode === 'brand'
    ? 'Pilih brand produk.'
    : activeCategory ? `Pilih jenis produk dalam ${activeCategory.name}.` : 'Pilih kategori produk.';
  const allOptionTitle = mode === 'brand'
    ? 'Semua Brand'
    : activeCategory ? 'Semua Jenis' : 'Semua Kategori';
  const allOptionDescription = mode === 'brand'
    ? 'Tampilkan produk dari semua brand'
    : activeCategory ? `Tampilkan semua jenis dalam ${activeCategory.name}` : 'Tampilkan produk dari semua kategori';

  return (
    <>
      {isLoggedIn && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featureRow}>
        <MarketplaceRegionPicker selectedRegion={selectedRegion} onSelect={onRegionSelect} />
        {features.map((feature) => (
          <Pressable key={feature.label} accessibilityRole="button" accessibilityLabel={feature.label} onPress={feature.onPress} style={({ pressed }) => [styles.feature, pressed && styles.pressed]}>
            <View style={[styles.glyphWrap, { backgroundColor: tokens.primarySoft }]}>
              <Text style={[styles.glyph, { color: palette.primary }]}>{feature.glyph}</Text>
            </View>
            <Text numberOfLines={1} style={[styles.featureLabel, { color: tokens.foreground }]}>{feature.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      }

      <AppBottomSheet
        visible={isLoggedIn && mode !== null}
        onClose={close}
        title={title}
        titleColor={palette.primary}
        subtitle={subtitle}
        scrollable
        maxHeight="84%"
        contentContainerStyle={styles.listContent}
        header={mode === 'category' && activeCategory
          ? <Pressable accessibilityRole="button" accessibilityLabel="Kembali ke daftar kategori" onPress={() => { setActiveCategory(null); setSearch(''); }} style={styles.backRow}><Text style={[styles.backText, { color: palette.primary }]}>‹  Kembali ke kategori</Text></Pressable>
          : undefined}
        stickyContent={<View style={styles.stickyArea}>
          <Pressable onPress={() => {
            if (mode === 'brand') onBrandSelect(null);
            else if (mode === 'category' && activeCategory) { onCategorySelect(activeCategory); onTypeSelect(null); }
            else { onCategorySelect(null); onTypeSelect(null); }
            close();
          }} style={[styles.allOption, { backgroundColor: tokens.primarySoft, borderColor: tokens.borderSoft }]}>
            <View style={[styles.optionIcon, { backgroundColor: tokens.card }]}><Text style={{ color: palette.primary, fontSize: 15 }}>{mode === 'brand' ? '◇' : '▦'}</Text></View>
            <View style={styles.optionCopy}>
              <Text numberOfLines={1} style={[styles.optionTitle, { color: palette.primary }]}>{allOptionTitle}</Text>
              <Text numberOfLines={1} style={[styles.optionDescription, { color: tokens.textSoft }]}>{allOptionDescription}</Text>
            </View>
            {((mode === 'brand' && !selectedBrand) || (mode === 'category' && !selectedCategory && !selectedType) || (mode === 'category' && activeCategory && !selectedType))
              && <Text style={[styles.selectedMark, { color: palette.primary }]}>✓</Text>}
          </Pressable>
          <AppTextInput
            value={search}
            onChangeText={setSearch}
            placeholder={mode === 'brand' ? 'Cari brand…' : activeCategory ? 'Cari jenis produk…' : 'Cari kategori…'}
            accessibilityLabel={mode === 'brand' ? 'Cari brand' : activeCategory ? 'Cari jenis produk' : 'Cari kategori'}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            density="compact"
            leading={<Text style={{ color: tokens.textSoft }}>⌕</Text>}
            trailing={search ? <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => setSearch('')} hitSlop={9}><Text style={{ color: tokens.textSoft, fontSize: 18 }}>×</Text></Pressable> : undefined}
          />
        </View>}
      >
        {loading ? <View style={styles.status}><ActivityIndicator color={palette.primary} /><Text style={[styles.statusText, { color: tokens.textSoft }]}>Memuat pilihan…</Text></View>
          : error ? <Text style={[styles.statusText, styles.error, { color: palette.danger }]}>{error}</Text>
            : <AppSearchableOptionList
              key={`${mode}-${activeCategory?.id ?? 'all'}`}
              options={searchableOptions}
              density="compact"
              showSearchInput={false}
              emptyMessage={mode === 'brand' ? 'Brand tidak ditemukan.' : activeCategory ? 'Jenis produk tidak ditemukan.' : 'Kategori tidak ditemukan.'}
              onValueChange={(value) => {
                const option = options.find((item) => String(item.id) === value);
                if (!option) return;
                if (mode === 'brand') {
                  onBrandSelect(option as MarketplaceBrand);
                  close();
                } else if (mode === 'category' && !activeCategory) {
                  setActiveCategory(option as MarketplaceCategory);
                  setSearch('');
                } else if (mode === 'category' && activeCategory) {
                  onCategorySelect(activeCategory);
                  onTypeSelect(option as MarketplaceProductType);
                  close();
                }
              }}
            />}
      </AppBottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  featureRow: { alignItems: 'flex-start', gap: 18, paddingHorizontal: 4, paddingTop: 1, paddingBottom: 10 },
  feature: { minWidth: 48, maxWidth: 92, alignItems: 'center', gap: 4 },
  glyphWrap: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  glyph: { fontSize: 20, lineHeight: 23, fontWeight: '700' },
  featureLabel: { maxWidth: 92, fontSize: 9, lineHeight: 12, fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.62 },
  backRow: { alignSelf: 'flex-start', paddingVertical: 3, paddingHorizontal: 2 },
  backText: { fontSize: 12, fontWeight: '700' },
  stickyArea: { gap: 8 },
  listContent: { paddingTop: 3 },
  allOption: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 11, paddingHorizontal: 9, paddingVertical: 5 },
  optionIcon: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  optionCopy: { flex: 1, minWidth: 0 },
  optionTitle: { fontSize: 12, fontWeight: '700' },
  optionDescription: { marginTop: 1, fontSize: 9, lineHeight: 12 },
  selectedMark: { fontSize: 15, fontWeight: '800' },
  status: { minHeight: 120, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  statusText: { paddingHorizontal: 18, paddingVertical: 22, fontSize: 12, textAlign: 'center' },
  error: { lineHeight: 18 },
});
