//=========================================================
//apps\mobile\src\app\tenan-unit\[ownerType]\[ownerId].tsx
//=========================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, ImageBackground, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { PublicHeader } from '@/components/marketplace/PublicHeader';
import { MarketplaceProductSectionHeading } from '@/components/marketplace/products/MarketplaceProductSectionHeading';
import { useAuth } from '@/contexts/auth-context';
import { API_ORIGIN, fetchPublicStoreListing, hasUserScope, productImageUrl, type Product } from '@/lib/api';
import { useTheme } from '@/theme';

type OwnerType = 'tenant' | 'unit';
type StoreData = Record<string, any>;

function resolveStoreImage(value: unknown, ownerType: OwnerType, kind: 'logo' | 'banner' | 'company' = 'logo') {
  const path = String(value ?? '').trim();
  if (!path) return undefined;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (/^\/?uploads\//i.test(path)) return `${API_ORIGIN}/${path.replace(/^\/+/, '')}`;
  if (path.startsWith('/')) return `${API_ORIGIN}${path}`;
  const folder = kind === 'company' ? 'company-logo' : ownerType === 'unit' ? `unit-${kind}` : '';
  return `${API_ORIGIN}/${folder ? `uploads/${folder}/` : ''}${path}`;
}

export default function PublicStorefrontScreen() {
  const params = useLocalSearchParams<{ ownerType?: string | string[]; ownerId?: string | string[] }>();
  const rawOwnerType = Array.isArray(params.ownerType) ? params.ownerType[0] : params.ownerType;
  const rawOwnerId = Array.isArray(params.ownerId) ? params.ownerId[0] : params.ownerId;
  const validOwnerType = rawOwnerType === 'tenant' || rawOwnerType === 'unit';
  const ownerType: OwnerType = rawOwnerType === 'unit' ? 'unit' : 'tenant';
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const [store, setStore] = useState<StoreData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadStore = useCallback(async (refresh = false) => {
    if (!validOwnerType || !rawOwnerId) {
      setError('Tautan etalase tidak valid.');
      setLoading(false);
      return;
    }
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const result = await fetchPublicStoreListing(ownerType, rawOwnerId);
      setStore(result.store);
      setProducts(result.products);
    } catch (cause) {
      setStore(null);
      setProducts([]);
      setError(cause instanceof Error ? cause.message : 'Etalase belum dapat dimuat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [ownerType, rawOwnerId, validOwnerType]);

  useEffect(() => { void loadStore(); }, [loadStore]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    return products.filter((item) => !query || `${item.name ?? ''} ${item.brand_name ?? ''}`.toLocaleLowerCase('id-ID').includes(query));
  }, [products, search]);

  const storeName = String(store?.name || (ownerType === 'unit' ? 'Unit usaha' : 'Tenant'));
  const banner = resolveStoreImage(store?.banner, ownerType, 'banner');
  const logo = resolveStoreImage(store?.logo_url, ownerType, 'logo');
  const companyName = String(store?.parent_company_name || store?.company?.name || '');
  const companyLogo = resolveStoreImage(store?.parent_company_logo || store?.company?.logo_url, ownerType, 'company');
  const location = [store?.kabupaten_name, store?.provinsi_name].filter(Boolean).join(', ');

  const openProduct = (product: Product) => router.push({
    pathname: '/products/[slug]',
    params: { slug: String(product.slug || product.id), source: product.product_source || 'PRODUCT' },
  } as Href);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      <PublicHeader
        searchValue={search}
        onSearchChange={setSearch}
        isLoggedIn={Boolean(token)}
        onCartPress={() => token ? router.push('/cart') : router.push('/login')}
        onNotificationPress={() => token ? router.push('/notifications') : router.push('/login')}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadStore(true)} tintColor={palette.primary} />}
      >
        {loading ? (
          <View style={styles.state}><ActivityIndicator color={palette.primary} /><Text style={[styles.stateText, { color: tokens.textSoft }]}>Memuat etalase…</Text></View>
        ) : error || !store ? (
          <View style={styles.state}>
            <Text style={[styles.stateTitle, { color: tokens.foreground }]}>Etalase belum dapat dibuka</Text>
            <Text style={[styles.stateText, { color: tokens.textSoft }]}>{error || 'Data tenant atau unit usaha tidak ditemukan.'}</Text>
            <Pressable onPress={() => router.replace('/products')}><Text style={[styles.backLink, { color: palette.primary }]}>Kembali ke katalog</Text></Pressable>
          </View>
        ) : (
          <>
            <View style={[styles.profile, { backgroundColor: tokens.card, borderColor: tokens.borderSoft }]}>
              {banner ? (
                <ImageBackground source={{ uri: banner }} resizeMode="cover" style={styles.banner}>
                  <View style={styles.bannerShade} />
                  <Text numberOfLines={2} style={styles.bannerTitle}>{storeName}</Text>
                </ImageBackground>
              ) : null}
              <View style={styles.identity}>
                <View style={[styles.logoFrame, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
                  {logo ? <Image source={{ uri: logo }} resizeMode="contain" style={styles.logo} /> : <Text style={[styles.logoFallback, { color: palette.primary }]}>{ownerType === 'unit' ? '▤' : '⌂'}</Text>}
                </View>
                <View style={styles.identityCopy}>
                  <Text style={[styles.eyebrow, { color: palette.primary }]}>{ownerType === 'unit' ? 'ETALASE COMPANY UNIT' : 'ETALASE TENANT'}</Text>
                  <Text numberOfLines={2} style={[styles.name, { color: tokens.foreground }]}>{storeName}</Text>
                  {!!store?.tagline && <Text numberOfLines={2} style={[styles.tagline, { color: tokens.textSoft }]}>{store.tagline}</Text>}
                </View>
              </View>
              {!!store?.description && <Text style={[styles.description, { color: tokens.textSoft }]}>{store.description}</Text>}
              <View style={[styles.metaRow, { borderTopColor: tokens.borderSoft }]}>
                <Text style={[styles.metaLabel, { color: tokens.textSoft }]}>{location || 'Lokasi belum dicantumkan'}</Text>
                <Text style={[styles.metaCount, { color: palette.primary }]}>{products.length} produk</Text>
              </View>
              {ownerType === 'unit' && <View style={[styles.companyRow, { backgroundColor: tokens.surfaceSoft }]}>
                <View style={[styles.companyLogoFrame, { backgroundColor: tokens.card }]}>
                  {companyLogo ? <Image source={{ uri: companyLogo }} resizeMode="contain" style={styles.companyLogo} /> : <Text style={[styles.companyFallback, { color: palette.primary }]}>▦</Text>}
                </View>
                <View style={styles.companyCopy}>
                  <Text style={[styles.companyCaption, { color: tokens.textSoft }]}>Unit usaha dari</Text>
                  <Text numberOfLines={1} style={[styles.companyName, { color: tokens.foreground }]}>{companyName || 'Company induk'}</Text>
                </View>
              </View>}
              {!!store?.address && <Text style={[styles.address, { color: tokens.textSoft }]}>{store.address}</Text>}
            </View>

            <View style={styles.productsSection}>
              <MarketplaceProductSectionHeading
                title="Produk di Etalase"
                subtitle={`Produk dari ${storeName}.`}
                icon="▦"
              />
              {visibleProducts.length ? (
                <View style={styles.grid}>
                  {visibleProducts.map((product, index) => <View key={`${product.product_source}-${product.id}-${index}`} style={styles.cell}>
                    <ProductCard product={product} imageUrl={productImageUrl(product)} onPress={() => openProduct(product)} />
                  </View>)}
                </View>
              ) : (
                <View style={[styles.empty, { backgroundColor: tokens.card, borderColor: tokens.borderSoft }]}>
                  <Text style={[styles.emptyTitle, { color: tokens.foreground }]}>{search ? 'Produk tidak ditemukan' : 'Belum ada produk'}</Text>
                  <Text style={[styles.stateText, { color: tokens.textSoft }]}>{search ? 'Coba kata kunci lain.' : 'Etalase ini belum memiliki produk yang dipublikasikan.'}</Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
      <MarketplaceFooter
        isLoggedIn={Boolean(token)} user={user} onRefreshUser={() => { void refreshUser(); }}
        onHomePress={() => router.replace('/products')} onLoginPress={() => router.push('/login')}
        onChatPress={() => router.push('/chat')}
        onDashboardPress={() => {
          if (hasUserScope(user, 'company')) router.push('/dashboard' as Href);
          else {
            const context = user?.tenant_id || user?.tenantId || user?.contextUuid;
            if (context) router.push(`/dashboard/${context}` as Href);
          }
        }}
        onSystemDashboardPress={() => Alert.alert('System Dashboard', 'Dashboard system belum tersedia di aplikasi mobile.')}
        onOpenStore={() => router.push('/tenant/open' as Href)} onSignOut={() => void signOut()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 8, paddingTop: 8, paddingBottom: 20, gap: 14 },
  state: { minHeight: 360, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 8 },
  stateTitle: { fontSize: 16, fontWeight: '800', textAlign: 'center' },
  stateText: { fontSize: 11, lineHeight: 17, textAlign: 'center' },
  backLink: { padding: 8, fontSize: 12, fontWeight: '800' },
  profile: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderRadius: 14 },
  banner: { height: 118, justifyContent: 'flex-end', padding: 13 },
  bannerShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.32)' },
  bannerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 12, paddingTop: 13 },
  logoFrame: { width: 50, height: 50, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { width: 44, height: 44 },
  logoFallback: { fontSize: 23, fontWeight: '800' },
  identityCopy: { flex: 1, minWidth: 0, gap: 2 },
  eyebrow: { fontSize: 8, fontWeight: '800', letterSpacing: 0.8 },
  name: { fontSize: 16, lineHeight: 20, fontWeight: '900' },
  tagline: { fontSize: 10, lineHeight: 14 },
  description: { paddingHorizontal: 12, paddingTop: 9, fontSize: 11, lineHeight: 17 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 11, marginHorizontal: 12, paddingTop: 9, borderTopWidth: StyleSheet.hairlineWidth },
  metaLabel: { flex: 1, fontSize: 10 },
  metaCount: { marginLeft: 8, fontSize: 10, fontWeight: '800' },
  companyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, margin: 12, marginTop: 10, padding: 9, borderRadius: 10 },
  companyLogoFrame: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  companyLogo: { width: 26, height: 26 },
  companyFallback: { fontSize: 16, fontWeight: '800' },
  companyCopy: { flex: 1, minWidth: 0 },
  companyCaption: { fontSize: 9 },
  companyName: { marginTop: 1, fontSize: 11, fontWeight: '800' },
  address: { marginHorizontal: 12, marginBottom: 12, fontSize: 10, lineHeight: 15 },
  productsSection: { gap: 11 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 9 },
  cell: { width: '49%' },
  empty: { alignItems: 'center', gap: 5, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 20 },
  emptyTitle: { fontSize: 13, fontWeight: '800' },
});
