//================================
//apps\mobile\src\app\products.tsx
//================================

import { router, type Href } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { MarketplaceAnnouncementTicker } from '@/components/marketplace/MarketplaceAnnouncementTicker';
import { MarketplaceFeatureQuickAccess } from '@/components/marketplace/MarketplaceFeatureQuickAccess';
import { MarketplaceHeroBanner } from '@/components/marketplace/MarketplaceHeroBanner';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { PublicHeader } from '@/components/marketplace/PublicHeader';
import { DiscoveryProductSections } from '@/components/marketplace/products/DiscoveryProductSections';
import { MarketplaceProductSectionHeading } from '@/components/marketplace/products/MarketplaceProductSectionHeading';
import { StickyProductSectionHeader } from '@/components/marketplace/products/StickyProductSectionHeader';
import { useAuth } from '@/contexts/auth-context';
import { fetchPublicProducts, hasRFQMarketplaceAccess, hasUserScope, productImageUrl, type MarketplaceBrand, type MarketplaceCategory, type MarketplaceProductType, type MarketplaceRegion, type Product } from '@/lib/api';
import { useTheme } from '@/theme';

type ProductSectionPosition = { key: string; title: string; icon: string; y: number };

export default function ProductsScreen() {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette: themePalette, tokens } = useTheme();
  const palette = { page: tokens.background, text: tokens.foreground, muted: tokens.textSoft, accent: themePalette.primary, danger: themePalette.danger };
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MarketplaceCategory | null>(null);
  const [selectedType, setSelectedType] = useState<MarketplaceProductType | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<MarketplaceBrand | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<MarketplaceRegion | null>(null);
  const [busy, setBusy] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [stickySection, setStickySection] = useState<ProductSectionPosition | null>(null);
  const sectionPositions = useRef<Record<string, ProductSectionPosition>>({});
  const scrollOffset = useRef(0);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const hasCatalogFilter = Boolean(search.trim() || selectedCategory || selectedType || selectedBrand || selectedRegion);

  useEffect(() => {
    if (token) return;
    setSelectedCategory(null);
    setSelectedType(null);
    setSelectedBrand(null);
    setSelectedRegion(null);
  }, [token]);

  const updateStickySection = useCallback((offset = scrollOffset.current) => {
    const keys = hasCatalogFilter ? ['catalog'] : ['popular', 'secondary', 'catalog'];
    const sections = keys.map((key) => sectionPositions.current[key]).filter((item): item is ProductSectionPosition => Boolean(item));
    if (sections.length === 0 || offset <= sections[0].y + 10) {
      setStickySection(null);
      return;
    }
    const activationLine = offset + 42;
    let active = sections[0];
    for (const section of sections) {
      if (section.y <= activationLine) active = section;
    }
    setStickySection((current) => current?.key === active.key && current.title === active.title ? current : active);
  }, [hasCatalogFilter]);

  const registerSection = useCallback((key: string, title: string, icon: string, y: number) => {
    sectionPositions.current[key] = { key, title, icon, y };
    updateStickySection();
  }, [updateStickySection]);

  const handleScroll = useCallback((event: { nativeEvent: { contentOffset: { y: number } } }) => {
    scrollOffset.current = event.nativeEvent.contentOffset.y;
    updateStickySection(scrollOffset.current);
  }, [updateStickySection]);

  const loadProducts = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setBusy(true);
    setError('');
    try {
      // The public marketplace catalog is the same for guests and signed-in users.
      setProducts(await fetchPublicProducts(search));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Produk gagal dimuat.');
    } finally {
      setBusy(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => { void loadProducts(); }, 250);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const visibleProducts = useMemo(() => products.filter((item) => {
    const data = item as Product & Record<string, any>;
    if (selectedCategory && String(data.product_category_id ?? data.category_id ?? data.category?.id ?? '') !== String(selectedCategory.id)) return false;
    if (selectedType && String(data.product_type_id ?? data.product_type?.id ?? '') !== String(selectedType.id)) return false;
    if (selectedBrand) {
      const brandId = data.brand_id ?? data.brand?.id ?? data.brand_uuid ?? data.brand_configuration?.id;
      const brandName = data.brand_name ?? data.brandName ?? data.brand?.name ?? data.brand?.brand_name ?? data.brand_configuration?.name;
      if (String(brandId ?? '').toLowerCase() !== String(selectedBrand.id).toLowerCase() && String(brandName ?? '').toLocaleLowerCase('id-ID') !== selectedBrand.name.toLocaleLowerCase('id-ID')) return false;
    }
    if (selectedRegion) {
      const provinceId = data.seller_province_id ?? data.provinsi_id ?? data.province_id ?? data.tenant?.provinsi_id ?? data.seller?.provinsi_id;
      const provinceName = data.provinsi_nama ?? data.province_name ?? data.seller_province_name ?? data.tenant?.provinsi_nama ?? data.seller?.province_name;
      const regencyId = data.seller_city_id ?? data.kabupaten_id ?? data.regency_id ?? data.tenant?.kabupaten_id ?? data.seller?.kabupaten_id;
      const regencyName = data.kabupaten_nama ?? data.regency_name ?? data.seller_city_name ?? data.tenant?.kabupaten_nama ?? data.seller?.regency_name ?? data.store_city ?? data.city;
      const provinceMatches = String(provinceId ?? '').toLowerCase() === selectedRegion.provinceId.toLowerCase()
        || String(provinceName ?? '').toLocaleLowerCase('id-ID') === selectedRegion.provinceName.toLocaleLowerCase('id-ID');
      if (!provinceMatches) return false;
      if (selectedRegion.regencyId || selectedRegion.regencyName) {
        const regencyMatches = String(regencyId ?? '').toLowerCase() === String(selectedRegion.regencyId ?? '').toLowerCase()
          || String(regencyName ?? '').toLocaleLowerCase('id-ID') === String(selectedRegion.regencyName ?? '').toLocaleLowerCase('id-ID');
        if (!regencyMatches) return false;
      }
    }
    return true;
  }), [products, selectedBrand, selectedCategory, selectedRegion, selectedType]);
  const leftProducts = visibleProducts.filter((_, index) => index % 2 === 0);
  const rightProducts = visibleProducts.filter((_, index) => index % 2 === 1);
  const catalogTitle = selectedType?.name || selectedCategory?.name || (search.trim() ? 'Hasil pencarian' : 'Semua Produk');
  const openProduct = (product: Product) => router.push({
    pathname: '/products/[slug]',
    params: { slug: String(product.slug || product.id), source: product.product_source || 'PRODUCT' },
  } as Href);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.page }]}>
      <PublicHeader
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
          scrollRef.current?.scrollTo({ y: 0, animated: false });
          scrollOffset.current = 0;
          setStickySection(null);
        }}
        isLoggedIn={Boolean(token)}
        onCartPress={() => token ? router.push('/cart') : router.push('/login')}
        onNotificationPress={() => token ? router.push('/notifications') : router.push('/login')}
      />
      <MarketplaceAnnouncementTicker />
      <View style={styles.scrollRegion}>
        <ScrollView ref={scrollRef} style={styles.productScroll} contentContainerStyle={[styles.list, products.length === 0 && styles.listEmpty]}
          onScroll={handleScroll} scrollEventThrottle={16}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadProducts(true)} tintColor={palette.accent} />}>
          <MarketplaceHeroBanner />
          <MarketplaceFeatureQuickAccess
            isLoggedIn={Boolean(token)}
            selectedRegion={selectedRegion}
            selectedBrand={selectedBrand}
            selectedCategory={selectedCategory}
            selectedType={selectedType}
            canAccessRFQCenter={Boolean(token) && hasRFQMarketplaceAccess(user)}
            onRegionSelect={setSelectedRegion}
            onBrandSelect={setSelectedBrand}
            onCategorySelect={(category) => { setSelectedCategory(category); setSelectedType(null); }}
            onTypeSelect={setSelectedType}
          />
          {!!error && <View style={[styles.errorBox, { backgroundColor: tokens.dangerSoft, borderColor: tokens.borderSoft }]}>
            <Text style={[styles.errorText, { color: palette.danger }]}>{error}</Text>
            <Text accessibilityRole="button" onPress={() => void loadProducts()} style={[styles.retry, { color: palette.accent }]}>Coba lagi</Text>
          </View>}
          {!hasCatalogFilter && <DiscoveryProductSections onProductPress={openProduct} onSectionLayout={registerSection} />}
          <View onLayout={(event) => registerSection('catalog', catalogTitle, '▦', event.nativeEvent.layout.y)} style={styles.catalogHeading}>
            <View style={styles.catalogHeadingContent}>
              <MarketplaceProductSectionHeading
                title={catalogTitle}
                subtitle={hasCatalogFilter ? 'Hasil sesuai pencarian dan filter.' : 'Jelajahi semua produk di marketplace.'}
                icon={hasCatalogFilter ? '⌕' : '▦'}
              />
            </View>
            <Text style={[styles.catalogSort, { color: palette.muted }]}>Terbaru</Text>
          </View>
          {busy ? <View style={styles.center}><ActivityIndicator color={palette.accent} size="large" /></View> : visibleProducts.length > 0
            ? <View style={styles.columns}>
                <View style={styles.column}>{leftProducts.map((item, index) => <ProductCard key={`${item.product_source}-${item.id ?? `left-${index}`}`} product={item} imageUrl={productImageUrl(item)} onPress={() => openProduct(item)} />)}</View>
                <View style={styles.column}>{rightProducts.map((item, index) => <ProductCard key={`${item.product_source}-${item.id ?? `right-${index}`}`} product={item} imageUrl={productImageUrl(item)} onPress={() => openProduct(item)} />)}</View>
              </View>
            : <View style={styles.empty}><Text style={[styles.emptyTitle, { color: palette.text }]}>Belum ada produk</Text><Text style={[styles.emptyText, { color: palette.muted }]}>Coba ubah kata kunci pencarian atau tarik layar untuk memuat ulang.</Text></View>}
        </ScrollView>
        {stickySection && <View pointerEvents="none" style={styles.stickyOverlay}><StickyProductSectionHeader title={stickySection.title} icon={stickySection.icon} /></View>}
      </View>
      <MarketplaceFooter
        isLoggedIn={Boolean(token)}
        user={user}
        onRefreshUser={() => { void refreshUser(); }}
        onHomePress={() => router.replace('/products')}
        onLoginPress={() => router.push('/login')}
        onChatPress={() => router.push('/chat')}
        onDashboardPress={() => {
          if (hasUserScope(user, 'company')) {
            router.push('/dashboard' as Href);
            return;
          }
          if (hasUserScope(user, 'tenant')) {
            const tenantId = user?.tenant_id || user?.tenantId || user?.contextUuid;
            if (tenantId) router.push(`/dashboard/${tenantId}` as Href);
            else Alert.alert('Toko belum tersedia', 'Data tenant untuk akun ini belum ditemukan.');
          }
        }}
        onSystemDashboardPress={() => Alert.alert('System Dashboard', 'Dashboard system belum tersedia di aplikasi mobile.')}
        onOpenStore={() => router.push('/tenant/open' as Href)}
        onSignOut={() => void signOut()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollRegion: { flex: 1, position: 'relative' },
  productScroll: { flex: 1 },
  list: { paddingHorizontal: 8, paddingBottom: 20 },
  listEmpty: { flexGrow: 1 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  column: { flex: 1, minWidth: 0, gap: 8 },
  catalogHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 4, marginTop: 6, marginBottom: 10, gap: 6 },
  catalogHeadingContent: { flex: 1, minWidth: 0 },
  stickyOverlay: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2, elevation: 2 },
  catalogSort: { alignSelf: 'flex-end', marginBottom: 3, fontSize: 10, fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', justifyContent: 'center', padding: 28, flex: 1 },
  emptyTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  emptyText: { fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  errorBox: { marginHorizontal: 4, marginBottom: 12, padding: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  errorText: { fontSize: 13 },
  retry: { fontWeight: '700', fontSize: 13, marginTop: 8 },
});
