//===========================================================================================
//apps\mobile\src\features\tenant-unit\marketplace-orders\components\MarketplaceOrderCard.tsx
//===========================================================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { MarketplaceOrder } from '../types/marketplace-order.types';
import { formatCurrency, formatMarketplaceDate, getMarketplaceOrderStage, getMarketplaceStageLabel } from '../utils/marketplace-order.utils';

export function MarketplaceOrderCard({ order, onPress }: { order: MarketplaceOrder; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  const stage = getMarketplaceOrderStage(order);
  const tone = stage === 'COMPLETED' || stage === 'PAID'
    ? { color: palette.success, bg: tokens.successSoft }
    : stage === 'CANCELLED' ? { color: palette.danger, bg: tokens.dangerSoft }
      : stage === 'OTHER' ? { color: tokens.textSoft, bg: tokens.surfaceSoft }
        : { color: palette.warning, bg: `${palette.warning}18` };
  return <Pressable accessibilityRole="button" accessibilityLabel={`Lihat pesanan marketplace ${order.order_number}`} onPress={onPress}>
    <AppCard padding={10} radius={7} style={styles.card}>
      <View style={styles.main}>
        <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }} size={17} tintColor={palette.primary} /></View>
        <View style={styles.copy}>
          <View style={styles.titleRow}><Text numberOfLines={1} style={[styles.number, { color: tokens.foreground }]}>{order.order_number}</Text><View style={[styles.badge, { backgroundColor: tone.bg }]}><Text numberOfLines={1} style={[styles.badgeText, { color: tone.color }]}>{getMarketplaceStageLabel(stage)}</Text></View></View>
          <Text numberOfLines={1} style={[styles.customer, { color: tokens.textSoft }]}>{order.customer_name || 'Pembeli marketplace'}{order.customer_phone ? ` · ${order.customer_phone}` : ''}</Text>
        </View>
        <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textMuted} />
      </View>
      <View style={[styles.metaRow, { borderTopColor: tokens.borderSoft }]}>
        <View style={styles.meta}><SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={12} tintColor={tokens.textMuted} /><Text numberOfLines={1} style={[styles.date, { color: tokens.textSoft }]}>{formatMarketplaceDate(order.order_date ?? order.created_at)}</Text></View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.total, { color: tokens.foreground }]}>{formatCurrency(order.total_amount)}</Text>
      </View>
      <View style={styles.bottomMeta}><Text numberOfLines={1} style={[styles.itemCount, { color: tokens.textMuted }]}>{order.items.length} item{order.items.length === 1 ? '' : 's'}</Text>{!!order.shipping_courier && <Text numberOfLines={1} style={[styles.courier, { color: tokens.textMuted }]}>{order.shipping_courier}{order.shipping_service ? ` · ${order.shipping_service}` : ''}</Text>}</View>
    </AppCard>
  </Pressable>;
}

const styles = StyleSheet.create({ card: { gap: 7 }, main: { minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 8 }, icon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, copy: { flex: 1, minWidth: 0, gap: 3 }, titleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 }, number: { flex: 1, minWidth: 0, fontSize: 10, fontWeight: '900' }, badge: { maxWidth: 120, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 }, badgeText: { fontSize: 7, fontWeight: '800' }, customer: { fontSize: 8 }, metaRow: { minHeight: 27, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6 }, meta: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 4 }, date: { fontSize: 8 }, total: { maxWidth: '44%', fontSize: 10, fontWeight: '900', textAlign: 'right' }, bottomMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, itemCount: { fontSize: 8 }, courier: { maxWidth: '72%', fontSize: 8, textAlign: 'right' } });
