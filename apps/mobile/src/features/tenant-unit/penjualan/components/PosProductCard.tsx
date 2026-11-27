//============================================================================
//apps\mobile\src\features\tenant-unit\penjualan\components\PosProductCard.tsx
//============================================================================
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { PosProduct } from '../types/penjualan.types';

export function PosProductCard({ product, onAdd }: { product: PosProduct; onAdd: (product: PosProduct) => void }) {
  const { palette, tokens } = useTheme();
  const unit = product.units.find((item) => item.is_base) ?? product.units[0];
  const unavailable = product.stock <= 0;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Tambahkan ${product.name} ke keranjang`} disabled={unavailable} onPress={() => onAdd(product)} style={({ pressed }) => [styles.pressable, pressed && !unavailable && styles.pressed, unavailable && styles.unavailable]}>
      <AppCard padding={0} radius={7} style={styles.card}>
        <View style={[styles.imageFrame, { backgroundColor: tokens.surfaceSoft }]}>
          {product.image_url ? <Image source={{ uri: product.image_url }} resizeMode="cover" style={styles.image} /> : <SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={24} tintColor={tokens.textMuted} />}
          {unavailable && <View style={[styles.stockBadge, { backgroundColor: palette.danger }]}><Text style={[styles.stockText, { color: palette.primaryForeground }]}>Habis</Text></View>}
        </View>
        <View style={styles.details}>
          <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.name, { color: tokens.foreground }]}>{product.name}</Text>
          <View style={styles.brandRow}>
            <SymbolView name={{ ios: 'tag', android: 'sell', web: 'sell' }} size={10} tintColor={palette.primary} />
            <Text numberOfLines={1} style={[styles.brand, { color: tokens.textSoft }]}>{product.brand_name || 'Tanpa merek'}</Text>
          </View>
          <View style={styles.priceRow}>
            <View style={styles.priceText}>
              <Text style={[styles.currency, { color: palette.primary }]}>Rp.</Text>
              <Text numberOfLines={1} style={[styles.price, { color: palette.primary }]}>{(unit?.price ?? product.price).toLocaleString('id-ID')}</Text>
              <Text numberOfLines={1} style={[styles.unit, { color: tokens.textSoft }]}>/{unit?.name ?? 'Pcs'}</Text>
            </View>
          </View>
          <View style={styles.stockRow}>
            <SymbolView name={{ ios: 'cube.box', android: 'inventory_2', web: 'inventory_2' }} size={10} tintColor={unavailable ? palette.danger : tokens.textSoft} />
            <Text numberOfLines={1} style={[styles.stockText, { color: unavailable ? palette.danger : tokens.textSoft }]}>Stok {product.stock} {unit?.name ?? 'Pcs'}</Text>
            {!!product.warehouse && <><View style={[styles.separator, { backgroundColor: tokens.border }]} /><SymbolView name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }} size={10} tintColor={tokens.textSoft} /><Text numberOfLines={1} style={[styles.warehouse, { color: tokens.textSoft }]}>{product.warehouse}</Text></>}
          </View>
        </View>
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { minWidth: 0, width: '48.5%', flexBasis: '48.5%', flexGrow: 0 }, pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] }, unavailable: { opacity: 0.58 },
  card: { width: '100%', alignSelf: 'flex-start', gap: 0, borderRadius: 7, overflow: 'hidden' }, imageFrame: { width: '100%', aspectRatio: 1.45, borderTopLeftRadius: 7, borderTopRightRadius: 7, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }, image: { width: '100%', height: '100%' }, details: { gap: 4, paddingHorizontal: 7, paddingTop: 6, paddingBottom: 7 },
  stockBadge: { position: 'absolute', left: 5, bottom: 5, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 3 }, stockText: { fontSize: 8, fontWeight: '700' }, name: { minHeight: 14, fontSize: 10, lineHeight: 14, fontWeight: '700' },
  brandRow: { height: 13, flexDirection: 'row', alignItems: 'center', gap: 4 }, brand: { flex: 1, minWidth: 0, fontSize: 8, lineHeight: 11 },
  priceRow: { minHeight: 22, flexDirection: 'row', alignItems: 'center', gap: 3 }, priceText: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 2 }, currency: { alignSelf: 'flex-start', marginTop: 2, fontSize: 7, lineHeight: 9, fontWeight: '700' }, price: { flexShrink: 1, fontSize: 11, lineHeight: 15, fontWeight: '800' }, unit: { maxWidth: 38, flexShrink: 1, alignSelf: 'flex-end', marginBottom: 1, fontSize: 7, lineHeight: 9 },
  stockRow: { minHeight: 12, flexDirection: 'row', alignItems: 'center', gap: 3 }, separator: { width: 1, height: 9, marginHorizontal: 2 }, warehouse: { flexShrink: 1, fontSize: 7, lineHeight: 10 },
});
