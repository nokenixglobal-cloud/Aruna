//==========================================================================
//apps\mobile\src\features\tenant-unit\orders\components\OrderRecordCard.tsx
//==========================================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { Order } from '../types/order.types';
import { formatOrderDate, formatRupiah, statusLabel } from '../utils/order.utils';

export function OrderRecordCard({ order, onPress }: { order: Order; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  const statusTone = order.status === 'done' || order.status === 'completed'
    ? { fg: palette.success, bg: tokens.successSoft }
    : ['cancel', 'cancelled', 'canceled', 'void'].includes(order.status)
      ? { fg: palette.danger, bg: tokens.dangerSoft }
      : order.status === 'draft' ? { fg: tokens.textSoft, bg: tokens.surfaceSoft } : { fg: palette.primary, bg: tokens.primarySoft };
  return <Pressable accessibilityRole="button" accessibilityLabel={`Buka pesanan ${order.order_number}`} onPress={onPress}>
    <AppCard padding={10} radius={7} style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'receipt_long', web: 'receipt_long' }} size={17} tintColor={palette.primary} /></View>
        <View style={styles.copy}>
          <View style={styles.titleRow}><Text numberOfLines={1} style={[styles.orderNo, { color: tokens.foreground }]}>{order.order_number}</Text><View style={[styles.pill, { backgroundColor: statusTone.bg }]}><Text numberOfLines={1} style={[styles.pillText, { color: statusTone.fg }]}>{statusLabel(order.status)}</Text></View></View>
          <Text numberOfLines={1} style={[styles.customer, { color: tokens.textSoft }]}>{order.customer_name || 'Customer umum'}{order.customer_phone ? ` · ${order.customer_phone}` : ''}</Text>
        </View>
        <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textMuted} />
      </View>
      <View style={[styles.bottom, { borderTopColor: tokens.borderSoft }]}>
        <View style={styles.meta}><SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={12} tintColor={tokens.textMuted} /><Text numberOfLines={1} style={[styles.metaText, { color: tokens.textSoft }]}>{formatOrderDate(order.order_date ?? order.created_at)}</Text><Text style={[styles.dot, { color: tokens.textMuted }]}>·</Text><Text numberOfLines={1} style={[styles.metaText, { color: order.payment_status === 'paid' ? palette.success : palette.warning }]}>{statusLabel(order.payment_status)}</Text></View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.amount, { color: tokens.foreground }]}>{formatRupiah(order.total_amount)}</Text>
      </View>
      <Text style={[styles.items, { color: tokens.textMuted }]} numberOfLines={1}>{order.items.length} item{order.items.length === 1 ? '' : 's'} · Produksi {statusLabel(order.production_status)}</Text>
    </AppCard>
  </Pressable>;
}

const styles = StyleSheet.create({ card: { gap: 8 }, top: { minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 9 }, icon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, copy: { flex: 1, minWidth: 0, gap: 3 }, titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, orderNo: { flex: 1, minWidth: 0, fontSize: 11, fontWeight: '800' }, pill: { maxWidth: 112, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 }, pillText: { fontSize: 8, fontWeight: '800' }, customer: { fontSize: 9 }, bottom: { minHeight: 27, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6 }, meta: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 4 }, metaText: { fontSize: 8, fontWeight: '600' }, dot: { fontSize: 10 }, amount: { maxWidth: '48%', fontSize: 11, fontWeight: '900', textAlign: 'right' }, items: { fontSize: 8 }, });
