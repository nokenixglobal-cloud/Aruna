import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import type { PosOrder } from '../types/penjualan.types';
import { formatRupiah } from '../utils/currency';

type Props = { visible: boolean; orders: PosOrder[]; onClose: () => void; onSelect: (order: PosOrder) => void };

function orderTotal(order: PosOrder) {
  return order.items.reduce((total, item) => total + Number(item.subtotal ?? Number(item.quantity ?? item.qty ?? 0) * Number(item.price ?? item.base_price ?? 0)), 0);
}

function orderItemCount(order: PosOrder) {
  return order.items.reduce((count, item) => count + Number(item.quantity ?? item.qty ?? 0), 0);
}

export function PosPendingOrdersSheet({ visible, orders, onClose, onSelect }: Props) {
  const { palette, tokens } = useTheme();
  const [query, setQuery] = useState('');
  const filteredOrders = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase('id-ID');
    return keyword ? orders.filter((order) => `${order.order_number} ${order.customer_name ?? ''} ${order.customer_phone ?? ''}`.toLocaleLowerCase('id-ID').includes(keyword)) : orders;
  }, [orders, query]);

  return <AppBottomSheet visible={visible} onClose={onClose} title="Pesanan menunggu pembayaran" subtitle={`${orders.length} pesanan siap dilanjutkan`} closeLabel="Tutup daftar pesanan" maxHeight="86%" scrollable contentContainerStyle={styles.content}>
    <AppTextInput value={query} onChangeText={setQuery} placeholder="Cari nomor pesanan atau customer…" returnKeyType="search" density="compact" leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textSoft} />} />
    <View style={styles.list}>
      {filteredOrders.length ? filteredOrders.map((order) => <Pressable key={order.id} accessibilityRole="button" accessibilityLabel={`Lanjutkan pesanan ${order.order_number}, ${order.customer_name || 'Customer'}`} onPress={() => onSelect(order)} style={({ pressed }) => [styles.orderPressable, pressed && styles.pressed]}>
        <AppCard padding={10} radius={10} style={styles.orderCard}>
          <View style={[styles.orderIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'receipt_long', web: 'receipt_long' }} size={17} tintColor={palette.primary} /></View>
          <View style={styles.orderInfo}>
            <Text numberOfLines={1} style={[styles.orderNumber, { color: tokens.foreground }]}>{order.order_number}</Text>
            <Text numberOfLines={1} style={[styles.customer, { color: tokens.textSoft }]}>{order.customer_name || 'Customer'}</Text>
            <Text numberOfLines={1} style={[styles.meta, { color: tokens.textMuted }]}>{orderItemCount(order)} barang</Text>
          </View>
          <View style={styles.totalInfo}>
            <Text style={[styles.amount, { color: palette.primary }]}>{formatRupiah(orderTotal(order))}</Text>
            <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textMuted} />
          </View>
        </AppCard>
      </Pressable>) : <AppEmptyState style={styles.empty} icon={{ ios: 'doc.text', android: 'receipt_long', web: 'receipt_long' }} title={orders.length ? 'Pesanan tidak ditemukan' : 'Belum ada pesanan pending'} description={orders.length ? 'Coba kata pencarian lain.' : 'Pesanan yang menunggu pembayaran akan muncul di sini.'} />}
    </View>
  </AppBottomSheet>;
}

const styles = StyleSheet.create({
  content: { gap: 10, paddingBottom: 18 },
  list: { gap: 7 },
  orderPressable: { width: '100%' },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  orderCard: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  orderIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  orderInfo: { flex: 1, minWidth: 0, gap: 2 },
  orderNumber: { fontSize: 11, fontWeight: '800' },
  customer: { fontSize: 9 },
  meta: { fontSize: 8 },
  totalInfo: { alignItems: 'flex-end', gap: 4 },
  amount: { fontSize: 10, fontWeight: '800' },
  empty: { minHeight: 170, gap: 7, alignItems: 'center', justifyContent: 'center' },
});
