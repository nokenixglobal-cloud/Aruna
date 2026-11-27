//=======================================================================
//apps\mobile\src\components\marketplace\products\ProductDetailScreen.tsx
//=======================================================================

import { router, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { ProductDetailTabs, ProductReviewsSection } from '@/components/marketplace/products/ProductDetailTabs';
import { ProductImageGallery } from '@/components/marketplace/products/ProductImageGallery';
import { ProductInfoSection } from '@/components/marketplace/products/ProductInfoSection';
import { ProductOrderCard } from '@/components/marketplace/products/ProductOrderCard';
import { ProductSellerCard } from '@/components/marketplace/products/ProductSellerCard';
import { RelatedProductsRow } from '@/components/marketplace/products/RelatedProductsRow';
import { StickyProductSectionHeader } from '@/components/marketplace/products/StickyProductSectionHeader';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { addCartItem } from '@/features/marketplace/cart/services/cart.service';
import { startProductConversation } from '@/features/marketplace/chat/services/chat.service';
import {
  fetchPublicProductActivity,
  fetchPublicProductDetail,
  fetchPublicStoreProducts,
  fetchSimilarProducts,
  recordPublicProductView,
  type Product,
  type PublicProductDetail,
} from '@/lib/api';

type ProductDetailScreenProps = { slug: string; source?: string };
type RelatedSectionPosition = { key: 'same-store' | 'similar'; title: string; icon: string; y: number };

function activePromotion(item: Record<string, any> | null | undefined) {
  if (!item || (item.discount_type && item.discount_type !== 'amount')) return null;
  const regularPrice = Number(item.price ?? 0);
  const salePrice = Number(item.discount_price ?? 0);
  const startsAt = new Date(String(item.discount_start_at ?? '')).getTime();
  const endsAt = new Date(String(item.discount_end_at ?? '')).getTime();
  const now = Date.now();
  if (!regularPrice || !salePrice || salePrice >= regularPrice || !Number.isFinite(startsAt) || !Number.isFinite(endsAt) || endsAt <= startsAt || now < startsAt || now >= endsAt) return null;
  return { regularPrice, salePrice, percent: Math.round((1 - salePrice / regularPrice) * 100) };
}

const formatMoney = (value: number) => value.toLocaleString('id-ID');

export function ProductDetailScreen({ slug, source }: ProductDetailScreenProps) {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const colors = { page: tokens.background, card: tokens.card, border: tokens.border, text: tokens.foreground, muted: tokens.textSoft, accent: palette.primary, soft: tokens.primarySoft, danger: palette.danger, green: palette.success };
  const [detail, setDetail] = useState<PublicProductDetail | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Record<string, any> | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [soldCount, setSoldCount] = useState<number | null>(null);
  const [sameStore, setSameStore] = useState<Product[]>([]);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [orderPosition, setOrderPosition] = useState(0);
  const [stickyRelatedSection, setStickyRelatedSection] = useState<RelatedSectionPosition | null>(null);

  const openAuth = () => {
    const returnToProduct = `/products/${encodeURIComponent(slug)}${source ? `?source=${encodeURIComponent(source)}` : ''}`;
    router.push({ pathname: '/login', params: { redirect: returnToProduct } } as any);
  };
  const relatedSectionPositions = useRef<Partial<Record<'same-store' | 'similar', RelatedSectionPosition>>>({});
  const scrollOffset = useRef(0);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const product = detail?.product;
  const variants = Array.isArray(product?.variants) ? product.variants as Record<string, any>[] : [];
  const productSource = product?.product_source === 'ASSEMBLED' ? 'ASSEMBLED' : 'PRODUCT';

  const updateStickyRelatedSection = useCallback((offset = scrollOffset.current) => {
    const sections = (['same-store', 'similar'] as const)
      .map((key) => relatedSectionPositions.current[key])
      .filter((item): item is RelatedSectionPosition => Boolean(item));
    if (sections.length === 0 || offset <= sections[0].y + 10) {
      setStickyRelatedSection(null);
      return;
    }
    const activationLine = offset + 42;
    let active = sections[0];
    for (const section of sections) {
      if (section.y <= activationLine) active = section;
    }
    setStickyRelatedSection((current) => current?.key === active.key ? current : active);
  }, []);

  const registerRelatedSection = useCallback((key: 'same-store' | 'similar', title: string, icon: string, y: number) => {
    relatedSectionPositions.current[key] = { key, title, icon, y };
    updateStickyRelatedSection();
  }, [updateStickyRelatedSection]);

  const handleDetailScroll = useCallback((event: { nativeEvent: { contentOffset: { y: number } } }) => {
    scrollOffset.current = event.nativeEvent.contentOffset.y;
    updateStickyRelatedSection(scrollOffset.current);
  }, [updateStickyRelatedSection]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setDetail(null);
    setSelectedVariant(null);
    setQuantity(1);
    relatedSectionPositions.current = {};
    scrollOffset.current = 0;
    setStickyRelatedSection(null);
    fetchPublicProductDetail(slug, source).then((result) => {
      if (!active) return;
      setDetail(result);
      setSelectedVariant(Array.isArray(result.product.variants) ? result.product.variants[0] ?? null : null);
      const currentProduct = result.product;
      const currentSource = currentProduct.product_source === 'ASSEMBLED' ? 'ASSEMBLED' : 'PRODUCT';
      const productId = String(currentProduct.id);
      void recordPublicProductView(productId, currentSource, token || undefined).catch(() => undefined);
      void fetchPublicProductActivity(productId, currentSource).then((activity) => {
        if (active) setSoldCount(Number(activity.sold_count ?? 0));
      }).catch(() => undefined);
      const ownerId = String(currentProduct.unit_uuid || currentProduct.tenant_id || '');
      if (ownerId) {
        void fetchPublicStoreProducts(currentProduct.unit_uuid ? 'unit' : 'tenant', ownerId)
          .then((items: Product[]) => { if (active) setSameStore(items.filter((item) => String(item.id) !== productId).slice(0, 10)); })
          .catch(() => undefined);
      }
      void fetchSimilarProducts(productId, currentSource)
        .then((items) => { if (active) setSimilar(items.slice(0, 10)); })
        .catch(() => undefined);
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Produk tidak ditemukan atau sudah tidak tersedia.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [slug, source, token]);

  const onProductPress = useCallback((item: Product) => {
    router.push({ pathname: '/products/[slug]', params: { slug: String(item.slug || item.id), source: item.product_source || 'PRODUCT' } } as Href);
  }, []);

  if (loading) return <SafeAreaView style={[styles.center, { backgroundColor: colors.page }]}><ActivityIndicator size="large" color={colors.accent} /><Text style={[styles.loadingText, { color: colors.muted }]}>Memuat detail produk...</Text></SafeAreaView>;
  if (!product) return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.page }]}>
      <View style={[styles.topBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}><Pressable onPress={() => router.back()} style={styles.backButton}><Text style={[styles.backText, { color: colors.accent }]}>‹</Text></Pressable><Text style={[styles.topTitle, { color: colors.text }]}>Detail Produk</Text></View>
      <View style={styles.errorState}><Text style={[styles.errorTitle, { color: colors.text }]}>Produk tidak ditemukan</Text><Text style={[styles.errorMessage, { color: colors.muted }]}>{error || 'Produk ini sudah tidak tersedia atau telah dipindahkan.'}</Text><Pressable onPress={() => router.replace('/products')} style={[styles.returnButton, { backgroundColor: colors.accent }]}><Text style={styles.returnText}>Kembali ke katalog</Text></Pressable></View>
    </SafeAreaView>
  );

  const data = product as Product & Record<string, any>;
  const storeName = String(data.store_name || data.company_unit_name || data.tenant_name || detail?.seller?.name || 'toko ini');
  const ownerType = data.unit_uuid ? 'unit' : 'tenant';
  const ownerId = String(data.unit_uuid || data.tenant_id || '');
  const openStore = () => {
    if (!ownerId) return;
    router.push({ pathname: '/tenan-unit/[ownerType]/[ownerId]', params: { ownerType, ownerId } } as Href);
  };
  const priceSource = selectedVariant || data;
  const promotion = activePromotion(priceSource) || (!selectedVariant ? activePromotion(data) : null);
  const price = promotion?.salePrice ?? Number(selectedVariant?.price ?? data.price ?? data.selling_price ?? data.min_price ?? 0);
  const basePrice = promotion?.regularPrice ?? Number(selectedVariant?.price ?? data.price ?? data.selling_price ?? data.min_price ?? 0);
  const unit = String(selectedVariant?.unit_symbol || selectedVariant?.units?.find((item: any) => item?.is_base)?.symbol || data.units?.find((item: any) => item?.is_base)?.symbol || data.unit || data.base_unit?.symbol || '').trim();
  const stockValue = selectedVariant?.stock ?? data.stock;
  const stock = stockValue === null || stockValue === undefined ? null : Math.max(0, Number(stockValue) || 0);
  const isAssembled = productSource === 'ASSEMBLED';
  const rating = Number(data.rating_average ?? data.average_rating ?? data.rating ?? 0);

  const handlePurchaseAction = async (action: 'Beli Sekarang' | 'Keranjang' | 'Chat', details: { quantity: number; variantId?: string; assembledSpec?: { width: number; height: number; depth: number; unit: string } }) => {
    if (!token) {
      openAuth();
      return;
    }
    try {
      if (action === 'Chat') {
        const result = await startProductConversation(token, String(data.id), productSource);
        const payload = result as any;
        const conversation = payload?.conversation ?? payload?.data?.conversation ?? payload;
        const conversationId = String(conversation?.id ?? conversation?.conversation_id ?? '');
        if (!conversationId) throw new Error('Percakapan berhasil dimulai, tetapi ID chat tidak diterima.');
        router.push({ pathname: '/(buyer)/chat', params: { conversationId } } as any);
        return;
      }
      const result = await addCartItem(token, {
        product_type: productSource === 'ASSEMBLED' ? 'assembled' : 'product',
        product_id: productSource === 'PRODUCT' ? String(data.id) : undefined,
        product_variant_id: productSource === 'PRODUCT' ? details.variantId : undefined,
        assembled_id: productSource === 'ASSEMBLED' ? String(data.id) : undefined,
        assembled_spec: details.assembledSpec ? { ...details.assembledSpec, qty: details.quantity } : undefined,
        qty: details.quantity,
        price,
      }) as any;
      const cartItemId = String(result?.id ?? result?.data?.id ?? '');
      if (action === 'Beli Sekarang') {
        router.push({ pathname: '/(buyer)/checkout', params: cartItemId ? { itemIds: cartItemId } : {} } as any);
        return;
      }
      Alert.alert('Produk ditambahkan', 'Produk sudah masuk ke keranjang.', [
        { text: 'Lanjut belanja', style: 'cancel' },
        { text: 'Buka keranjang', onPress: () => router.push('/cart') },
      ]);
    } catch (cause) {
      Alert.alert('Belum berhasil', cause instanceof Error ? cause.message : `${action} gagal diproses.`);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.page }]}>
      <View style={[styles.topBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Kembali" onPress={() => router.back()} style={styles.backButton}><Text style={[styles.backText, { color: colors.accent }]}>‹</Text></Pressable>
        <Text style={[styles.topTitle, { color: colors.text }]}>Detail Produk</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Keranjang" onPress={() => token ? router.push('/cart') : openAuth()} style={styles.cartButton}><Text style={[styles.cartIcon, { color: colors.accent }]}>▱</Text></Pressable>
      </View>

      <View style={styles.detailScrollRegion}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} onScroll={handleDetailScroll} scrollEventThrottle={16}>
          <ProductImageGallery product={product} />
          <ProductSellerCard product={product} seller={detail?.seller} />

          <ProductInfoSection product={product} price={price} basePrice={basePrice} promotion={promotion} soldCount={soldCount} stock={stock} unit={unit} isAssembled={isAssembled} />

          <ProductOrderCard
            product={data}
            variants={variants}
            selectedVariant={selectedVariant}
            quantity={quantity}
            price={price}
            stock={stock}
            unit={unit}
            onVariantChange={(variant) => { setSelectedVariant(variant); setQuantity(1); }}
            onQuantityChange={setQuantity}
            onAction={(action, details) => { void handlePurchaseAction(action, details); }}
            onLayout={setOrderPosition}
          />

          <ProductDetailTabs product={product} />
          <ProductReviewsSection />
          <RelatedProductsRow sectionKey="same-store" title={`Produk lain dari ${storeName}`} subtitle="Lihat semua produk toko ini." icon="▣" products={sameStore} onProductPress={onProductPress} onHeaderPress={ownerId ? openStore : undefined} onSectionLayout={registerRelatedSection} />
          <RelatedProductsRow sectionKey="similar" title="Produk Rekomendasi" subtitle="Pilihan serupa untuk Anda." icon="✦" products={similar} onProductPress={onProductPress} onSectionLayout={registerRelatedSection} />
        </ScrollView>
        {stickyRelatedSection && <View pointerEvents="none" style={styles.stickyRelatedOverlay}><StickyProductSectionHeader title={stickyRelatedSection.title} icon={stickyRelatedSection.icon} /></View>}
      </View>

      <View style={[styles.stickyBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <View style={styles.stickyPriceWrap}><Text style={[styles.stickyCaption, { color: colors.muted }]}>Harga</Text><Text numberOfLines={1} style={[styles.stickyPrice, { color: colors.accent }]}>Rp. {formatMoney(price)}</Text></View>
        <AppButton title="Atur & beli" onPress={() => scrollRef.current?.scrollTo({ y: Math.max(0, orderPosition - 16), animated: true })} style={styles.stickyButton} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 13, marginTop: 10 },
  topBar: { minHeight: 52, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 10 },
  backButton: { width: 38, height: 42, justifyContent: 'center' },
  backText: { fontSize: 34, lineHeight: 38 },
  topTitle: { flex: 1, fontSize: 15, fontWeight: '700' },
  cartButton: { width: 38, height: 40, alignItems: 'center', justifyContent: 'center' },
  cartIcon: { fontSize: 24, fontWeight: '700' },
  detailScrollRegion: { flex: 1, position: 'relative' },
  stickyRelatedOverlay: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2, elevation: 2 },
  content: { paddingHorizontal: 8, paddingTop: 8, gap: 8, paddingBottom: 30 },
  stickyBar: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14, paddingVertical: 8 },
  stickyPriceWrap: { flex: 1, minWidth: 0 },
  stickyCaption: { fontSize: 10 },
  stickyPrice: { fontSize: 14, fontWeight: '800', marginTop: 1 },
  stickyButton: { minWidth: 144, minHeight: 43, borderRadius: 9 },
  errorState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorTitle: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  errorMessage: { maxWidth: 300, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 8 },
  returnButton: { marginTop: 18, borderRadius: 9, paddingHorizontal: 16, paddingVertical: 11 },
  returnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
