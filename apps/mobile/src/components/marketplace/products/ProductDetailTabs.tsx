//=====================================================================
//apps\mobile\src\components\marketplace\products\ProductDetailTabs.tsx
//=====================================================================

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import type { Product } from '@/lib/api';
import { useTheme } from '@/theme';

type ProductDetailTabsProps = { product: Product };

export function ProductDetailTabs({ product }: ProductDetailTabsProps) {
  const [tab, setTab] = useState<'description' | 'specification'>('description');
  const { palette, tokens } = useTheme();
  const colors = { card: tokens.card, border: tokens.border, text: tokens.foreground, muted: tokens.textSoft, accent: palette.primary };
  const brand = product.brand_name || (product.brand as any)?.name || (product.brand_configuration as any)?.name;
  const specificationEntries: Array<[string, unknown]> = [
    ['Kategori', (product.category as any)?.name || product.category_name],
    ['Merek', brand],
    ['Kode produk', product.sku || product.product_code],
    ['Berat', product.weight ? `${product.weight} kg` : null],
    ['Satuan', product.unit_name || product.unit || (product.base_unit as any)?.symbol],
    ['Kondisi', product.condition],
  ];
  const specifications = specificationEntries.filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== '');

  return (
    <AppCard padding={0} radius={12} style={styles.card}>
      <View style={[styles.tabs, { borderBottomColor: colors.border }]}>
        {([['description', 'Deskripsi'], ['specification', 'Spesifikasi']] as const).map(([key, label]) => <Pressable key={key} onPress={() => setTab(key)} style={[styles.tab, tab === key && { borderBottomColor: colors.accent }]}>
          <Text style={[styles.tabText, { color: tab === key ? colors.accent : colors.muted }]}>{label}</Text>
        </Pressable>)}
      </View>
      {tab === 'description'
        ? <Text style={[styles.description, { color: colors.muted }]}>{String(product.description || product.short_description || 'Deskripsi produk belum tersedia.')}</Text>
        : specifications.length > 0
          ? <View style={styles.specifications}>{specifications.map(([label, value]) => <View key={label} style={[styles.specRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.specLabel, { color: colors.muted }]}>{label}</Text><Text style={[styles.specValue, { color: colors.text }]}>{String(value)}</Text>
            </View>)}</View>
          : <Text style={[styles.description, { color: colors.muted }]}>Spesifikasi produk belum tersedia.</Text>}
    </AppCard>
  );
}

export function ProductReviewsSection() {
  const { palette, tokens } = useTheme();
  const colors = { card: tokens.card, border: tokens.border, text: tokens.foreground, muted: tokens.textSoft, accent: palette.primary };
  return (
    <AppCard padding={14} radius={12} style={styles.reviewCard}>
      <View style={styles.reviewHeading}><Text style={[styles.reviewIcon, { color: colors.accent, backgroundColor: tokens.primarySoft }]}>☆</Text><View style={styles.reviewTitleWrap}>
        <Text style={[styles.reviewTitle, { color: colors.text }]}>Ulasan pelanggan</Text>
        <Text style={[styles.reviewSubtitle, { color: colors.muted }]}>Pengalaman pembeli tentang produk ini</Text>
      </View></View>
      <View style={[styles.emptyReviews, { borderTopColor: colors.border }]}>
        <Text style={[styles.reviewEmptyTitle, { color: colors.text }]}>Belum ada ulasan untuk produk ini</Text>
        <Text style={[styles.reviewSubtitle, { color: colors.muted, textAlign: 'center' }]}>Ulasan pembeli akan tampil di sini setelah tersedia.</Text>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  tabs: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth },
  tab: { paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: 12, fontWeight: '700' },
  description: { fontSize: 12, lineHeight: 20, padding: 15 },
  specifications: { paddingHorizontal: 15 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 11 },
  specLabel: { fontSize: 11 },
  specValue: { flex: 1, fontSize: 11, fontWeight: '600', textAlign: 'right' },
  reviewCard: { overflow: 'hidden' },
  reviewHeading: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 14, gap: 10 },
  reviewIcon: { width: 36, height: 36, borderRadius: 11, textAlign: 'center', textAlignVertical: 'center', fontSize: 22, fontWeight: '800', overflow: 'hidden' },
  reviewTitleWrap: { flex: 1 },
  reviewTitle: { fontSize: 14, fontWeight: '700' },
  reviewSubtitle: { fontSize: 10, lineHeight: 15, marginTop: 2 },
  emptyReviews: { alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 15, paddingVertical: 20, gap: 4 },
  reviewEmptyTitle: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
});
