//==================================================================================
//apps\mobile\src\features\tenant-unit\products\components\ProductManagementCard.tsx
//==================================================================================
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppActionMenuButton, type AppActionMenuItem } from '@/components/ui/buttons/AppActionMenuButton';
import { useTheme } from '@/theme';
import type { ManagedProduct } from '../types/product.types';
import { productState, productStock } from '../utils/product.utils';

type Props = { product: ManagedProduct; onOpen: () => void; onEdit: () => void; onVariants: () => void; onToggle: () => void; onPublish: () => void; onDelete: () => void };
const amount = (value: number) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value);

export function ProductManagementCard({ product, onOpen, onEdit, onVariants, onToggle, onPublish, onDelete }: Props) {
  const { palette, tokens } = useTheme();
  const state = productState(product);
  const stateColor = state.tone === 'success' ? palette.success : state.tone === 'warning' ? palette.warning : tokens.textSoft;
  const unitName = product.unit || 'Pcs';
  const prices = product.price_mode === 'VARIANT' ? (product.variants ?? []).map((variant) => Number(variant.price ?? 0)).filter((value) => value > 0) : [Number(product.price ?? 0)].filter((value) => value > 0);
  const low = prices.length ? Math.min(...prices) : 0;
  const high = prices.length ? Math.max(...prices) : 0;
  const actions: AppActionMenuItem[] = [
    { key: 'preview', label: 'Pratinjau produk', icon: { ios: 'eye', android: 'visibility', web: 'visibility' }, onPress: onOpen },
    { key: 'edit', label: 'Ubah produk', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: onEdit },
    ...(product.price_mode === 'VARIANT' ? [{ key: 'variants', label: 'Kelola varian', icon: { ios: 'square.stack.3d.up', android: 'layers', web: 'layers' } as const, onPress: onVariants }] : []),
    { key: 'active', label: product.is_active === false ? 'Aktifkan produk' : 'Nonaktifkan produk', icon: product.is_active === false ? { ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' } : { ios: 'pause.circle', android: 'pause_circle', web: 'pause_circle' }, onPress: onToggle },
    { key: 'publish', label: product.is_published ? 'Tarik dari marketplace' : 'Tayangkan ke marketplace', icon: product.is_published ? { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' } : { ios: 'globe', android: 'public', web: 'public' }, onPress: onPublish },
    { key: 'delete', label: 'Hapus produk', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, onPress: onDelete, danger: true },
  ];
  return <AppCard padding={0} radius={8} style={styles.card}>
    <View style={styles.imageFrame}>
      {product.image_url ? <Image source={{ uri: product.image_url }} resizeMode="cover" style={styles.image} /> : <View style={[styles.imageFallback, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={25} tintColor={tokens.textMuted} /></View>}
      <View style={[styles.status, { backgroundColor: state.tone === 'muted' ? tokens.surfaceSoft : `${stateColor}E8` }]}><View style={[styles.dot, { backgroundColor: stateColor }]} /><Text style={[styles.statusText, { color: state.tone === 'muted' ? tokens.textSoft : '#FFFFFF' }]}>{state.label === 'Tayang' ? 'Public' : state.label}</Text></View>
      <View style={styles.menu}><AppActionMenuButton title="Aksi produk" subtitle={product.name} accessibilityLabel={`Aksi untuk ${product.name}`} items={actions} floating /></View>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={`Pratinjau ${product.name}`} onPress={onOpen} style={({ pressed }) => [styles.details, pressed && styles.pressed]}>
      <Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{product.name}</Text>
      <View style={styles.brandRow}><SymbolView name={{ ios: 'tag', android: 'sell', web: 'sell' }} size={10} tintColor={palette.primary} /><Text numberOfLines={1} style={[styles.brand, { color: tokens.textSoft }]}>{product.brand_name || 'Tanpa merek'}</Text></View>
      {prices.length ? <View style={styles.priceRow}><Text style={[styles.rp, { color: palette.primary }]}>Rp.</Text><Text numberOfLines={1} adjustsFontSizeToFit style={[styles.price, { color: palette.primary }]}>{low === high ? amount(low) : `${amount(low)}–${amount(high)}`}</Text><Text numberOfLines={1} style={[styles.unit, { color: tokens.textSoft }]}>/{unitName}</Text></View> : <Text style={[styles.missing, { color: tokens.textMuted }]}>Harga belum ditentukan</Text>}
      <View style={[styles.stockRow, { borderTopColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'cube.box', android: 'inventory_2', web: 'inventory_2' }} size={11} tintColor={productStock(product) <= Number(product.min_stock ?? 0) ? palette.warning : tokens.textSoft} /><Text numberOfLines={1} style={[styles.stock, { color: productStock(product) <= Number(product.min_stock ?? 0) ? palette.warning : tokens.textSoft }]}>Stok {productStock(product)} {unitName}</Text>{product.price_mode === 'VARIANT' && <Text style={[styles.variants, { color: tokens.textMuted }]}>{product.variants?.length ?? 0} varian</Text>}</View>
    </Pressable>
  </AppCard>;
}

const styles = StyleSheet.create({ card: { width: '100%', overflow: 'hidden', alignSelf: 'flex-start' }, imageFrame: { width: '100%', aspectRatio: 1.08, position: 'relative', overflow: 'hidden', backgroundColor: '#E9EDF3' }, image: { width: '100%', height: '100%' }, imageFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' }, status: { position: 'absolute', right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 4, borderTopLeftRadius: 6, borderBottomRightRadius: 0 }, dot: { width: 5, height: 5, borderRadius: 3 }, statusText: { fontSize: 7, fontWeight: '900' }, menu: { position: 'absolute', top: 0, right: 0 }, details: { paddingHorizontal: 7, paddingTop: 6, paddingBottom: 7, gap: 3 }, pressed: { opacity: 0.76 }, name: { fontSize: 10, lineHeight: 14, fontWeight: '800' }, brandRow: { minHeight: 12, flexDirection: 'row', alignItems: 'center', gap: 4 }, brand: { flex: 1, minWidth: 0, fontSize: 8, lineHeight: 11 }, priceRow: { minHeight: 16, flexDirection: 'row', alignItems: 'flex-start', gap: 2 }, rp: { marginTop: 1, fontSize: 7, lineHeight: 10, fontWeight: '700' }, price: { flexShrink: 1, fontSize: 11, lineHeight: 14, fontWeight: '900' }, unit: { maxWidth: 42, flexShrink: 1, alignSelf: 'flex-end', marginBottom: 1, fontSize: 7, lineHeight: 9 }, missing: { fontSize: 8, lineHeight: 12, fontWeight: '700' }, stockRow: { minHeight: 17, flexDirection: 'row', alignItems: 'center', gap: 3, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 4 }, stock: { flex: 1, minWidth: 0, fontSize: 7, fontWeight: '700' }, variants: { fontSize: 7, fontWeight: '700' } });
