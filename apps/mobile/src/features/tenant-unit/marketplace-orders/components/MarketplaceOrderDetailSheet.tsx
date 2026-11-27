//==================================================================================================
//apps\mobile\src\features\tenant-unit\marketplace-orders\components\MarketplaceOrderDetailSheet.tsx
//==================================================================================================
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { MarketplaceOrder } from '../types/marketplace-order.types';
import { formatCurrency, formatMarketplaceDate, getMarketplaceOrderStage, getMarketplaceStageLabel } from '../utils/marketplace-order.utils';

export function MarketplaceOrderDetailSheet({ order, onClose }: { order: MarketplaceOrder | null; onClose: () => void }) {
  const { palette, tokens } = useTheme();
  if (!order) return null;
  const stage = getMarketplaceOrderStage(order);
  const stageColor = stage === 'COMPLETED' || stage === 'PAID' ? palette.success : stage === 'CANCELLED' ? palette.danger : stage === 'OTHER' ? tokens.textSoft : palette.warning;
  return <AppBottomSheet visible={!!order} onClose={onClose} title={order.order_number} subtitle={`${formatMarketplaceDate(order.order_date ?? order.created_at)} · ${getMarketplaceStageLabel(stage)}`} maxHeight="92%" scrollable closeLabel="Tutup detail pesanan marketplace" sheetStyle={styles.sheet} contentContainerStyle={styles.content}>
    <View style={styles.sections}>
      <AppCard padding={11} radius={7} tone="soft" style={styles.totalCard}>
        <View style={[styles.statusIcon, { backgroundColor: `${stageColor}18` }]}><SymbolView name={{ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }} size={18} tintColor={stageColor} /></View>
        <View style={styles.totalCopy}><Text style={[styles.label, { color: tokens.textSoft }]}>Total transaksi</Text><Text adjustsFontSizeToFit numberOfLines={1} style={[styles.total, { color: tokens.foreground }]}>{formatCurrency(order.total_amount)}</Text><Text style={[styles.statusText, { color: stageColor }]}>{getMarketplaceStageLabel(stage)}</Text></View>
      </AppCard>
      <Section title="Pembeli"><Info label="Nama" value={order.customer_name} icon="person" /><Info label="Nomor HP" value={order.customer_phone} icon="phone" /><Info label="Email" value={order.customer_email} icon="envelope" /><Info label="Alamat" value={order.customer_address} icon="location" /></Section>
      <Section title={`Produk · ${order.items.length} item`}>
        {order.items.length ? order.items.map((item, index) => <View key={item.id || `${item.name}-${index}`} style={[styles.itemRow, { borderBottomColor: tokens.borderSoft }]}><View style={styles.itemCopy}><Text numberOfLines={2} style={[styles.itemName, { color: tokens.foreground }]}>{item.name}</Text><Text style={[styles.itemMeta, { color: tokens.textSoft }]}>{item.quantity} × {formatCurrency(item.base_price)}</Text></View><Text numberOfLines={1} style={[styles.itemTotal, { color: tokens.foreground }]}>{formatCurrency(item.total_price)}</Text></View>) : <Text style={[styles.empty, { color: tokens.textSoft }]}>Rincian produk belum tersedia.</Text>}
      </Section>
      <Section title="Pembayaran & pengiriman"><Info label="Status pembayaran" value={labelStatus(order.payment_status)} icon="creditcard" /><Info label="Status pengiriman" value={labelStatus(order.shipping_status || order.production_status)} icon="shippingbox" /><Info label="Metode pengiriman" value={[order.shipping_method, order.shipping_courier, order.shipping_service].filter(Boolean).join(' · ')} icon="truck.box" /><Info label="Nomor resi" value={order.shipping_tracking_number} icon="number" /><Info label="Uang muka" value={order.dp_amount ? formatCurrency(order.dp_amount) : null} icon="banknote" /></Section>
      {!!order.notes && <Section title="Catatan"><Text style={[styles.notes, { color: tokens.foreground }]}>{order.notes}</Text></Section>}
    </View>
  </AppBottomSheet>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { tokens } = useTheme();
  return <View style={styles.section}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><AppCard padding={10} radius={7} tone="surface" style={styles.sectionCard}>{children}</AppCard></View>;
}
function Info({ label, value, icon }: { label: string; value?: string | null; icon: string }) {
  const { palette, tokens } = useTheme();
  return <View style={[styles.info, { borderBottomColor: tokens.borderSoft }]}><SymbolView name={{ ios: icon as any, android: 'info', web: 'info' }} size={14} tintColor={palette.primary} /><View style={styles.infoCopy}><Text style={[styles.infoLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.infoValue, { color: tokens.foreground }]}>{value || '—'}</Text></View></View>;
}
function labelStatus(value?: string | null) { if (!value) return '—'; return value.replace(/[_-]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase()); }

const styles = StyleSheet.create({ sheet: { paddingHorizontal: 13, borderTopLeftRadius: 16, borderTopRightRadius: 16 }, content: { paddingTop: 8, paddingBottom: 18 }, sections: { gap: 10 }, totalCard: { flexDirection: 'row', alignItems: 'center', gap: 9 }, statusIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, totalCopy: { flex: 1, minWidth: 0, gap: 1 }, label: { fontSize: 8 }, total: { fontSize: 15, fontWeight: '900' }, statusText: { fontSize: 8, fontWeight: '800' }, section: { gap: 5 }, sectionTitle: { fontSize: 10, fontWeight: '800' }, sectionCard: { gap: 0 }, info: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 4 }, infoCopy: { flex: 1, minWidth: 0, gap: 1 }, infoLabel: { fontSize: 8 }, infoValue: { fontSize: 9, lineHeight: 14, fontWeight: '600' }, itemRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 9, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 6 }, itemCopy: { flex: 1, minWidth: 0, gap: 2 }, itemName: { fontSize: 9, fontWeight: '700' }, itemMeta: { fontSize: 8 }, itemTotal: { maxWidth: '42%', fontSize: 9, fontWeight: '800', textAlign: 'right' }, empty: { fontSize: 9, paddingVertical: 8 }, notes: { fontSize: 9, lineHeight: 14 } });
