//=====================================================================
//apps\mobile\src\features\marketplace\cart\components\CartItemCard.tsx
//=====================================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import { formatMarketplaceMoney, isAssembledCartItem } from '../utils/cart.utils';
import type { CartLine } from '../types/cart.types';

export function CartItemCard({ line, checked, busy, onToggle, onQuantityChange }: { line: CartLine; checked: boolean; busy: boolean; onToggle: () => void; onQuantityChange: (qty: number) => void }) {
  const { palette, tokens } = useTheme();
  const assembled = isAssembledCartItem(line);
  const spec = line.assembled_spec;
  const detail = assembled
    ? `Ukuran ${spec?.width ?? '—'} × ${spec?.height ?? '—'}${spec?.depth ? ` × ${spec.depth}` : ''} ${spec?.unit || ''}`
    : line.variant_name || `${formatMarketplaceMoney(line.price_snapshot)} / item`;
  return (
    <AppCard padding={11} radius={5} style={styles.card}>
      <View style={styles.topRow}>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={onToggle} style={[styles.check, { borderColor: checked ? palette.primary : tokens.border, backgroundColor: checked ? palette.primary : 'transparent' }]}>
          {checked && <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={13} tintColor={palette.primaryForeground} />}
        </Pressable>
        <View style={[styles.productIcon, { backgroundColor: tokens.primarySoft }]}>
          <SymbolView name={assembled ? { ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' } : { ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }} size={20} tintColor={palette.primary} />
        </View>
        <View style={styles.copy}>
          <Text numberOfLines={2} style={[styles.name, { color: tokens.foreground }]}>{line.product_name || (assembled ? 'Produk rakitan' : 'Produk')}</Text>
          <Text numberOfLines={1} style={[styles.detail, { color: tokens.textSoft }]}>{detail}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Hapus produk" disabled={busy} onPress={() => onQuantityChange(0)} hitSlop={7} style={styles.remove}>
          <SymbolView name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }} size={17} tintColor={palette.danger} />
        </Pressable>
      </View>
      <View style={[styles.bottomRow, { borderTopColor: tokens.border }]}>
        <View style={[styles.stepper, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.border }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Kurangi jumlah" disabled={busy || line.qty <= 1} onPress={() => onQuantityChange(line.qty - 1)} style={styles.stepButton}>
            <SymbolView name={{ ios: 'minus', android: 'remove', web: 'remove' }} size={14} tintColor={tokens.foreground} />
          </Pressable>
          <Text style={[styles.quantity, { color: tokens.foreground }]}>{line.qty}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Tambah jumlah" disabled={busy} onPress={() => onQuantityChange(line.qty + 1)} style={styles.stepButton}>
            <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor={tokens.foreground} />
          </Pressable>
        </View>
        <View style={styles.subtotalWrap}>
          <Text style={[styles.subtotalLabel, { color: tokens.textSoft }]}>Subtotal</Text>
          <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.subtotal, { color: palette.primary }]}>{formatMarketplaceMoney(line.subtotal)}</Text>
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 }, topRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  check: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  productIcon: { width: 40, height: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 3 }, name: { fontSize: 12, fontWeight: '700', lineHeight: 16 }, detail: { fontSize: 10 },
  remove: { width: 30, height: 34, alignItems: 'center', justifyContent: 'center' },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 9 },
  stepper: { height: 32, flexDirection: 'row', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 8 },
  stepButton: { width: 31, height: 30, alignItems: 'center', justifyContent: 'center' }, quantity: { minWidth: 24, textAlign: 'center', fontSize: 12, fontWeight: '700' },
  subtotalWrap: { alignItems: 'flex-end', flex: 1, minWidth: 0, marginLeft: 10 }, subtotalLabel: { fontSize: 9 }, subtotal: { fontSize: 13, fontWeight: '800', marginTop: 1 },
});
