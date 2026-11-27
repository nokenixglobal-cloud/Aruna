//===========================================================================
//apps\mobile\src\features\tenant-unit\orders\components\OrderDetailSheet.tsx
//===========================================================================
import { Alert, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { SymbolView } from 'expo-symbols';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { useTheme } from '@/theme';
import type { Order } from '../types/order.types';
import { formatOrderDate, formatRupiah, statusLabel } from '../utils/order.utils';

type Props = { order: Order | null; busy: boolean; onClose: () => void; onSend: (order: Order) => void; onDelete: (order: Order) => void };
export function OrderDetailSheet({ order, busy, onClose, onSend, onDelete }: Props) {
  const { palette, tokens } = useTheme();
  if (!order) return null;
  const canSend = order.status === 'draft';
  const canDelete = order.status === 'draft';
  return <AppBottomSheet visible={!!order} onClose={onClose} title={order.order_number} subtitle={`${formatOrderDate(order.order_date ?? order.created_at)} · ${statusLabel(order.status)}`} closeLabel="Tutup detail pesanan" scrollable maxHeight="91%" sheetStyle={styles.sheet} contentContainerStyle={styles.content}>
    <View style={styles.sections}>
      <AppCard padding={11} radius={7} tone="soft" style={styles.totalCard}>
        <View style={styles.totalIcon}><SymbolView name={{ ios: 'creditcard', android: 'payments', web: 'payments' }} size={17} tintColor={palette.primary} /></View>
        <View style={styles.totalCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>Total pesanan</Text><Text adjustsFontSizeToFit numberOfLines={1} style={[styles.total, { color: tokens.foreground }]}>{formatRupiah(order.total_amount)}</Text></View>
      </AppCard>

      <Section title="Status pesanan">
        <Info label="Pesanan" value={statusLabel(order.status)} icon="doc.text" />
        <Info label="Pembayaran" value={statusLabel(order.payment_status)} icon="creditcard" />
        <Info label="Produksi" value={statusLabel(order.production_status)} icon="gearshape.2" />
      </Section>

      <Section title="Customer & penanggung jawab">
        <Info label="Customer" value={order.customer_name} icon="person" />
        <Info label="Nomor HP" value={order.customer_phone} icon="phone" />
        <Info label="Alamat" value={order.customer_address} icon="location" />
        <Info label="PIC" value={order.pic_name} icon="person.crop.circle" />
        <Info label="Nomor PIC" value={order.pic_phone} icon="phone" />
      </Section>

      <Section title={`Rincian barang · ${order.items.length} item`}>
        {order.items.length ? order.items.map((item, index) => <View key={item.id || `${item.name}-${index}`} style={[styles.itemRow, { borderBottomColor: tokens.borderSoft }]}>
          <View style={styles.itemCopy}><Text numberOfLines={2} style={[styles.itemName, { color: tokens.foreground }]}>{item.name}</Text><Text style={[styles.itemMeta, { color: tokens.textSoft }]}>{item.quantity} × {formatRupiah(item.base_price)}</Text></View>
          <Text numberOfLines={1} style={[styles.itemTotal, { color: tokens.foreground }]}>{formatRupiah(item.total_price)}</Text>
        </View>) : <Text style={[styles.empty, { color: tokens.textSoft }]}>Rincian barang belum tersedia.</Text>}
      </Section>

      <Section title="Jadwal & catatan">
        <Info label="Pengambilan" value={[order.pickup_date && formatOrderDate(order.pickup_date), order.pickup_time].filter(Boolean).join(' · ')} icon="calendar" />
        <Info label="Pengiriman" value={[order.shipping_method, order.shipping_courier].filter(Boolean).join(' · ')} icon="shippingbox" />
        <Info label="Nomor resi" value={order.shipping_tracking_number} icon="number" />
        {!!order.notes && <Text style={[styles.notes, { color: tokens.foreground }]}>{order.notes}</Text>}
      </Section>

      {(canSend || canDelete) && <View style={styles.actions}>
        {canSend && <AppButton title="Kirim ke kasir" size="medium" loading={busy} fullWidth onPress={() => onSend(order)}><View style={styles.buttonContent}><SymbolView name={{ ios: 'arrow.right.to.line', android: 'point_of_sale', web: 'point_of_sale' }} size={16} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Kirim ke kasir</Text></View></AppButton>}
        {canDelete && <AppButton title="Hapus pesanan" variant="outline" size="medium" disabled={busy} fullWidth onPress={() => Alert.alert('Hapus pesanan?', `Pesanan ${order.order_number} akan dihapus.`, [{ text: 'Batal', style: 'cancel' }, { text: 'Hapus', style: 'destructive', onPress: () => onDelete(order) }])} />}
      </View>}
    </View>
  </AppBottomSheet>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { tokens } = useTheme();
  return <View style={styles.section}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><AppCard padding={10} radius={7} tone="card" style={styles.sectionCard}>{children}</AppCard></View>;
}
function Info({ label, value, icon }: { label: string; value?: string | null; icon: string }) {
  const { palette, tokens } = useTheme();
  return <View style={[styles.info, { borderBottomColor: tokens.borderSoft }]}><SymbolView name={{ ios: icon as any, android: 'info', web: 'info' }} size={14} tintColor={palette.primary} /><View style={styles.infoCopy}><Text style={[styles.infoLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.infoValue, { color: tokens.foreground }]}>{value || '—'}</Text></View></View>;
}

const styles = StyleSheet.create({ sheet: { paddingHorizontal: 13, borderTopLeftRadius: 16, borderTopRightRadius: 16 }, content: { paddingTop: 9, paddingBottom: 17 }, sections: { gap: 10 }, totalCard: { flexDirection: 'row', alignItems: 'center', gap: 9 }, totalIcon: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: 'rgba(40,120,190,0.10)' }, totalCopy: { flex: 1, minWidth: 0, gap: 2 }, caption: { fontSize: 9 }, total: { fontSize: 15, fontWeight: '900' }, section: { gap: 5 }, sectionTitle: { fontSize: 10, fontWeight: '800' }, sectionCard: { gap: 0 }, info: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 4 }, infoCopy: { flex: 1, minWidth: 0, gap: 1 }, infoLabel: { fontSize: 8 }, infoValue: { fontSize: 9, lineHeight: 14, fontWeight: '600' }, itemRow: { minHeight: 43, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 6 }, itemCopy: { flex: 1, minWidth: 0, gap: 3 }, itemName: { fontSize: 9, fontWeight: '700' }, itemMeta: { fontSize: 8 }, itemTotal: { maxWidth: '42%', fontSize: 9, fontWeight: '800', textAlign: 'right' }, empty: { fontSize: 9, paddingVertical: 8 }, notes: { paddingTop: 8, fontSize: 9, lineHeight: 14 }, actions: { gap: 7, paddingTop: 2 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 7 }, buttonText: { fontSize: 12, fontWeight: '700' }, });
