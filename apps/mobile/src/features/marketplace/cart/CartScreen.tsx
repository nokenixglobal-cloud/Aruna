//========================================================
//apps\mobile\src\features\marketplace\cart\CartScreen.tsx
//========================================================
import { useMemo } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import { MarketplaceFeatureFrame } from '../MarketplaceFeatureFrame';
import { CartItemCard } from './components/CartItemCard';
import { useMarketplaceCart } from './hooks/useMarketplaceCart';
import { formatMarketplaceMoney } from './utils/cart.utils';

export function CartScreen() {
  const cart = useMarketplaceCart();
  const { palette, tokens } = useTheme();
  const totalItems = useMemo(() => cart.stores.reduce((sum, store) => sum + store.items.reduce((count, line) => count + line.qty, 0), 0), [cart.stores]);
  return (
    <MarketplaceFeatureFrame title="Keranjang Belanja" symbol={{ ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' } as any}>
      {cart.loading ? <View style={styles.center}><ActivityIndicator color={palette.primary} /><Text style={[styles.note, { color: tokens.textSoft }]}>Memuat keranjang…</Text></View> : (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.headingRow}><View><Text style={[styles.heading, { color: tokens.foreground }]}>Produk pilihanmu</Text><Text style={[styles.note, { color: tokens.textSoft }]}>{totalItems} item dari {cart.stores.length} toko</Text></View><Text style={[styles.selected, { color: palette.primary }]}>{cart.selectedIds.size} dipilih</Text></View>
            {!!cart.error && <AppCard padding={10} radius={5}><Text style={[styles.error, { color: palette.danger }]}>{cart.error}</Text><Text onPress={() => void cart.refresh()} style={[styles.retry, { color: palette.primary }]}>Coba lagi</Text></AppCard>}
            {!cart.stores.length ? <AppCard padding={20} radius={5} style={styles.empty}><Text style={[styles.emptyTitle, { color: tokens.foreground }]}>Keranjang masih kosong</Text><Text style={[styles.note, { color: tokens.textSoft }]}>Produk yang Anda tambahkan akan muncul di sini.</Text></AppCard> : cart.stores.map((store) => (
              <View key={store.cart_id} style={styles.storeGroup}>
                <View style={styles.storeTitleRow}><Text numberOfLines={1} style={[styles.storeTitle, { color: tokens.foreground }]}>{store.name}</Text><Text style={[styles.note, { color: tokens.textSoft }]}>{store.items.length} produk</Text></View>
                {store.items.map((line) => <CartItemCard key={line.groupKey} line={line} checked={line.ids.some((id) => cart.selectedIds.has(id))} busy={cart.busyKey === line.groupKey} onToggle={() => cart.toggleItem(line.ids)} onQuantityChange={(qty) => void cart.updateLine(line.ids, line.groupKey, qty)} />)}
              </View>
            ))}
            {!!cart.orders.length && <View style={styles.ordersSection}><Text style={[styles.heading, { color: tokens.foreground }]}>Pesanan terbaru</Text>{cart.orders.slice(0, 3).map((order) => <Text key={order.id} style={[styles.order, { color: tokens.textSoft }]}>{order.order_number} · {order.status || order.payment_status || 'Diproses'}</Text>)}</View>}
          </ScrollView>
          {!!cart.stores.length && <View style={[styles.summary, { backgroundColor: tokens.card, borderTopColor: tokens.border }]}>
            <View style={styles.summaryCopy}><Text style={[styles.note, { color: tokens.textSoft }]}>{cart.totals.quantity} item dipilih</Text><Text style={[styles.total, { color: tokens.foreground }]}>{formatMarketplaceMoney(cart.totals.subtotal)}</Text></View>
            <AppButton title="Lanjut checkout" onPress={cart.goCheckout} disabled={!cart.selectedIds.size} />
          </View>}
        </>
      )}
    </MarketplaceFeatureFrame>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 }, content: { padding: 12, paddingBottom: 20, gap: 12 },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, heading: { fontSize: 15, fontWeight: '800' }, note: { fontSize: 10, marginTop: 3 }, selected: { fontSize: 10, fontWeight: '700' },
  storeGroup: { gap: 8 }, storeTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 }, storeTitle: { flex: 1, fontSize: 12, fontWeight: '800' },
  empty: { alignItems: 'center', gap: 5, marginTop: 16 }, emptyTitle: { fontSize: 14, fontWeight: '800' }, error: { fontSize: 11 }, retry: { fontSize: 11, fontWeight: '700', marginTop: 5 },
  summary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 12, paddingVertical: 10 }, summaryCopy: { flex: 1, minWidth: 0 }, total: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  ordersSection: { gap: 7, marginTop: 5 }, order: { fontSize: 10 },
});
