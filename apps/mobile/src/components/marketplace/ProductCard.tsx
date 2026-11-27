//======================================================
//apps\mobile\src\components\marketplace\ProductCard.tsx
//======================================================

import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import type { Product } from '@/lib/api';
import { useTheme } from '@/theme';

type ProductCardProps = {
  product: Product;
  imageUrl?: string;
  onPress?: () => void;
  badgeOverride?: string;
};

function firstText(...values: unknown[]) {
  return values.find((value): value is string => typeof value === 'string' && value.trim().length > 0)?.trim();
}

function amount(value: number) {
  return value.toLocaleString('id-ID');
}

function getProductUnit(product: Record<string, any>) {
  const productUnits = Array.isArray(product.units) ? product.units : [];
  const variantUnits = Array.isArray(product.variants)
    ? product.variants.flatMap((variant: any) => Array.isArray(variant?.units) ? variant.units : [])
    : [];
  const unit = [...productUnits, ...variantUnits].find((item: any) => item?.is_base) ?? productUnits[0] ?? variantUnits[0];
  return firstText(
    unit?.symbol,
    unit?.name,
    product.pricing_unit_symbol,
    product.unit_symbol,
    product.unit_name,
    product.unitName,
    product.stock_unit,
    product.unit,
    product.calculation_type,
  );
}

function formatUnit(value: string) {
  const trimmed = value.trim();
  const known: Record<string, string> = { pcs: 'Pcs', pc: 'Pcs', piece: 'Pcs', pieces: 'Pcs' };
  const normalized = known[trimmed.toLowerCase()] ?? trimmed;
  return Array.from(normalized).slice(0, 3).join('');
}

export function ProductCard({ product, imageUrl, onPress, badgeOverride }: ProductCardProps) {
  const { mode, palette, tokens } = useTheme();
  const isDark = mode === 'dark';
  const colors = { card: tokens.card, border: tokens.border, text: tokens.foreground, muted: tokens.textSoft, image: tokens.surfaceSoft, accent: palette.primary, accentSoft: tokens.primarySoft };
  const data = product as Product & Record<string, any>;
  const title = firstText(data.name, data.nama_produk, data.product_name) ?? 'Produk';
  const brand = firstText(data.brand_name, data.brandName, data.brand?.name, data.brand_configuration?.name);
  const rawUnit = getProductUnit(data);
  const unit = rawUnit ? formatUnit(rawUnit) : undefined;
  const variants = Array.isArray(data.variants) ? data.variants : [];
  const variantPrices = variants.map((variant: any) => Number(variant?.price)).filter((price: number) => Number.isFinite(price) && price > 0);
  const priceMode = String(data.price_mode ?? data.priceMode ?? '').toUpperCase();
  const basePrice = Number(data.price ?? data.base_price ?? data.min_price ?? data.harga ?? data.costing?.estimated_price ?? data.cost_estimate);
  const discountedPrice = Number(data.discount_price);
  const hasDiscount = Number.isFinite(discountedPrice) && discountedPrice > 0 && Number.isFinite(basePrice) && basePrice > discountedPrice;
  const priceLabel = priceMode === 'VARIANT' && variantPrices.length
    ? `${amount(Math.min(...variantPrices))} – ${amount(Math.max(...variantPrices))}`
    : Number.isFinite(basePrice) && basePrice > 0
      ? amount(hasDiscount ? discountedPrice : basePrice)
      : null;
  const badge = badgeOverride ?? (data.is_promo || hasDiscount
    ? 'Promo'
    : data.is_featured
      ? 'Best Seller'
      : data.is_new || data.source === 'assembled'
        ? 'New'
        : firstText(data.badge));
  const visibleBadge = badge && ['new', 'baru'].includes(badge.toLowerCase()) ? 'New' : badge;
  const badgeForeground = badge === 'Promo' || !isDark ? '#FFFFFF' : '#0B1220';
  const rating = Number(data.rating ?? data.rating_average ?? data.average_rating ?? 4.8);
  const sold = Number(data.sold ?? data.sold_count ?? data.total_sold ?? 0);

  const cardContent = (
    <AppCard padding={0} radius={10} style={styles.card}>
      <View style={[styles.imageFrame, { backgroundColor: colors.image }]}>
        {imageUrl
          ? <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
          : <Text style={[styles.imageFallback, { color: colors.muted }]}>ARUNA</Text>}
        {visibleBadge ? <View style={[styles.badge, { backgroundColor: visibleBadge === 'Promo' ? '#D84343' : colors.accent }]}>
          <Text style={[styles.badgeText, { color: badgeForeground }]}>{visibleBadge}</Text>
        </View> : null}
        {priceMode === 'VARIANT' ? <Text style={styles.variantBadge}>Varian</Text> : null}
      </View>

      <View style={styles.details}>
        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.name, { color: colors.text }]}>{title}</Text>
        {brand ? <View style={styles.brandLine}>
          <View style={[styles.brandIcon, { borderColor: colors.accent }]}><View style={[styles.brandIconHole, { backgroundColor: colors.accent }]} /></View>
          <Text numberOfLines={1} style={[styles.brand, { color: colors.muted }]}>{brand}</Text>
        </View> : null}
        {priceLabel
          ? <View style={styles.priceLine}>
              <Text style={[styles.currency, { color: colors.accent }]}>Rp.</Text>
              <Text numberOfLines={1} style={[styles.price, { color: colors.accent }]}>{priceLabel}</Text>
              {unit ? <Text numberOfLines={1} style={[styles.unitSuffix, { color: colors.muted }]}>/{unit}</Text> : null}
            </View>
          : <Text style={[styles.priceMissing, { color: colors.muted }]}>Harga belum ditentukan</Text>}
        {hasDiscount ? <View style={styles.discountLine}><Text style={[styles.originalCurrency, { color: colors.muted }]}>Rp.</Text><Text style={[styles.originalPrice, { color: colors.muted }]}>{amount(basePrice)}</Text><Text style={styles.discountPercent}>{Math.round((1 - discountedPrice / basePrice) * 100)}% OFF</Text></View> : null}
        <View style={styles.metrics}>
          <Text style={styles.rating}>★</Text>
          <Text style={[styles.metricText, { color: colors.text }]}>{Number.isFinite(rating) ? rating.toFixed(1) : '4.8'}</Text>
          {sold > 0 ? <Text numberOfLines={1} style={[styles.metricText, { color: colors.muted }]}>· {sold}+ terjual</Text> : null}
        </View>
      </View>
    </AppCard>
  );

  return onPress
    ? <Pressable accessibilityRole="button" accessibilityLabel={`Lihat detail ${title}`} onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>{cardContent}</Pressable>
    : cardContent;
}

const styles = StyleSheet.create({
  card: { width: '100%', overflow: 'hidden' },
  pressed: { opacity: 0.84, transform: [{ scale: 0.99 }] },
  imageFrame: { width: '100%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  imageFallback: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  badge: { position: 'absolute', top: 0, left: 0, flexDirection: 'row', alignItems: 'center', gap: 3, overflow: 'hidden', borderBottomRightRadius: 7, paddingHorizontal: 6, paddingVertical: 3 },
  badgeText: { fontSize: 8, letterSpacing: 0.35, fontWeight: '800' },
  variantBadge: { position: 'absolute', top: 8, right: 8, overflow: 'hidden', borderRadius: 5, backgroundColor: '#111827CC', paddingHorizontal: 8, paddingVertical: 4, color: '#FFFFFF', fontSize: 10, fontWeight: '600' },
  details: { paddingHorizontal: 4, paddingTop: 5, paddingBottom: 5 },
  name: { fontSize: 13, lineHeight: 17, fontWeight: '600' },
  brandLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
  brandIcon: { width: 9, height: 9, borderWidth: 1, borderRadius: 2, transform: [{ rotate: '45deg' }], alignItems: 'center', justifyContent: 'center' },
  brandIconHole: { width: 2, height: 2, borderRadius: 1 },
  brand: { flex: 1, fontSize: 10, lineHeight: 13 },
  priceLine: { minWidth: 0, flexDirection: 'row', alignItems: 'flex-start', gap: 3, marginTop: 2 },
  currency: { paddingTop: 1, fontSize: 9, lineHeight: 12, fontWeight: '700' },
  price: { flexShrink: 1, minWidth: 0, fontSize: 13, lineHeight: 17, fontWeight: '800' },
  unitSuffix: { alignSelf: 'flex-end', flexShrink: 1, marginBottom: 1, fontSize: 7, lineHeight: 10, fontWeight: '600' },
  priceMissing: { marginTop: 2, fontSize: 11, lineHeight: 15, fontWeight: '600' },
  discountLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 3, marginTop: 0 },
  originalCurrency: { paddingTop: 1, fontSize: 8, lineHeight: 11 },
  originalPrice: { fontSize: 9, lineHeight: 12, textDecorationLine: 'line-through' },
  discountPercent: { marginLeft: 3, color: '#D84343', fontSize: 9, lineHeight: 12, fontWeight: '700' },
  metrics: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  rating: { color: '#E5A21A', fontSize: 12, fontWeight: '800' },
  metricText: { fontSize: 10, lineHeight: 14 },
});
