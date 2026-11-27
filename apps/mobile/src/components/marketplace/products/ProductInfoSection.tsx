//======================================================================
//apps\mobile\src\components\marketplace\products\ProductInfoSection.tsx
//======================================================================

import { StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { Product } from '@/lib/api';

type Promotion = { regularPrice: number; salePrice: number; percent: number } | null;

type ProductInfoSectionProps = {
  product: Product;
  price: number;
  basePrice: number;
  promotion: Promotion;
  soldCount: number | null;
  stock: number | null;
  unit: string;
  isAssembled: boolean;
};

const formatMoney = (value: number) => value.toLocaleString('id-ID');

export function ProductInfoSection({ product, price, basePrice, promotion, soldCount, stock, unit, isAssembled }: ProductInfoSectionProps) {
  const { palette, tokens } = useTheme();
  const colors = { card: tokens.card, text: tokens.foreground, muted: tokens.textSoft, accent: palette.primary, soft: tokens.primarySoft, danger: palette.danger, green: palette.success };
  const data = product as Product & Record<string, any>;
  const rating = Number(data.rating_average ?? data.average_rating ?? data.rating ?? 0);
  const brand = data.brand_name || data.brand?.name || data.brand_configuration?.name;

  return (
    <AppCard padding={14} radius={12}>
      {isAssembled && <Text style={[styles.assembledBadge, { backgroundColor: colors.soft, color: colors.accent }]}>PRODUK RAKITAN</Text>}
      <Text style={[styles.productName, { color: colors.text }]}>{String(data.name || data.nama_produk || 'Produk')}</Text>
      <View style={styles.metrics}>
        {rating > 0 ? <Text style={[styles.metric, { color: colors.text }]}>★ {rating.toFixed(1)}</Text> : <Text style={[styles.metric, { color: colors.muted }]}>Belum ada rating</Text>}
        {soldCount !== null && <Text style={[styles.metric, { color: colors.muted }]}>· {soldCount.toLocaleString('id-ID')} terjual</Text>}
        {stock !== null && !isAssembled && <Text style={[styles.metric, { color: stock > 0 ? colors.green : colors.danger }]}>· Stok {stock.toLocaleString('id-ID')}</Text>}
      </View>
      <View style={styles.priceRow}>
        <Text style={[styles.currency, { color: colors.accent }]}>Rp.</Text>
        <Text style={[styles.price, { color: colors.accent }]}>{price > 0 ? formatMoney(price) : 'Hubungi penjual'}</Text>
        {!!unit && <Text style={[styles.unit, { color: colors.muted }]}>/{unit}</Text>}
      </View>
      {!!promotion && <View style={styles.discountRow}><Text style={[styles.oldPrice, { color: colors.muted }]}>Rp. {formatMoney(basePrice)}</Text><Text style={[styles.discountBadge, { color: colors.danger }]}>{promotion.percent}% OFF</Text></View>}
      {!!brand && <View style={styles.brandLine}><Text style={[styles.brandLabel, { color: colors.muted }]}>Merek</Text><Text style={[styles.brandValue, { color: colors.text }]}>{String(brand)}</Text></View>}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  assembledBadge: { alignSelf: 'flex-start', overflow: 'hidden', borderRadius: 6, fontSize: 9, lineHeight: 15, fontWeight: '800', letterSpacing: 0.5, paddingHorizontal: 7, marginBottom: 7 },
  productName: { fontSize: 20, lineHeight: 27, fontWeight: '800' },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 8 },
  metric: { fontSize: 10, fontWeight: '600' },
  priceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 4, marginTop: 13 },
  currency: { fontSize: 11, lineHeight: 17, fontWeight: '700' },
  price: { fontSize: 23, lineHeight: 27, fontWeight: '900' },
  unit: { alignSelf: 'flex-end', fontSize: 11, lineHeight: 17, marginBottom: 2 },
  discountRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
  oldPrice: { fontSize: 11, textDecorationLine: 'line-through' },
  discountBadge: { fontSize: 10, fontWeight: '800' },
  brandLine: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  brandLabel: { fontSize: 11 },
  brandValue: { fontSize: 11, fontWeight: '700' },
});
