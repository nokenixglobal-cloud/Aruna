//=======================================================================================
//apps\mobile\src\features\tenant-unit\transactions\components\TransactionDetailSheet.tsx
//=======================================================================================
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { Transaction, TransactionsMode } from '../types/transaction.types';
import { formatRupiah, formatTransactionDate, paymentMethodLabel, statusLabel, transactionGrandTotal, transactionRemaining } from '../utils/transaction.utils';

type Props = { transaction: Transaction | null; fallback: Transaction | null; mode: TransactionsMode; loading: boolean; error: string; onClose: () => void };
export function TransactionDetailSheet({ transaction, fallback, mode, loading, error, onClose }: Props) {
  const { palette, tokens } = useTheme();
  const value = transaction ?? fallback;
  if (!fallback) return null;
  const remaining = value ? transactionRemaining(value) : 0;
  const total = value ? transactionGrandTotal(value) : 0;
  return <AppBottomSheet visible={!!fallback} onClose={onClose} title="Detail Transaksi" subtitle={fallback.order_number} maxHeight="93%" scrollable closeLabel="Tutup detail transaksi" sheetStyle={styles.sheet} contentContainerStyle={styles.content}>
    {loading && !value ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.muted, { color: tokens.textSoft }]}>Memuat detail transaksi…</Text></View> : error && !value ? <Text style={[styles.error, { color: palette.danger }]}>{error}</Text> : value ? <View style={styles.sections}>
      <AppCard padding={11} radius={7} tone="soft" style={styles.hero}>
        <View style={[styles.heroIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'receipt', android: 'receipt_long', web: 'receipt_long' }} size={18} tintColor={palette.primary} /></View>
        <View style={styles.heroCopy}><Text style={[styles.invoice, { color: tokens.foreground }]}>{value.invoice_number || value.order_number}</Text><Text numberOfLines={1} style={[styles.heroMeta, { color: tokens.textSoft }]}>{formatTransactionDate(value.created_at)} · {mode}</Text></View>
        <StatusBadge status={value.status} />
      </AppCard>

      <Section title="Informasi customer"><Info label="Nama" value={value.customer_name?.trim() || 'Customer umum'} icon="person" /><Info label="Nomor HP" value={value.customer_phone} icon="phone" /><Info label="Email" value={value.customer_email} icon="envelope" /><Info label="Alamat" value={value.customer_address} icon="location" /></Section>

      <Section title={`Detail item · ${value.items.length} item`}>
        {value.items.length ? value.items.map((item, index) => <View key={item.id || `${item.name}-${index}`} style={[styles.itemRow, { borderBottomColor: tokens.borderSoft }]}><View style={styles.itemCopy}><Text numberOfLines={2} style={[styles.itemName, { color: tokens.foreground }]}>{item.name}</Text><Text style={[styles.itemMeta, { color: tokens.textSoft }]}>{item.quantity} {item.unit_name || 'Pcs'} × {formatRupiah(item.price)}</Text></View><Text numberOfLines={1} style={[styles.itemTotal, { color: tokens.foreground }]}>{formatRupiah(item.subtotal ?? item.quantity * item.price)}</Text></View>) : <Text style={[styles.muted, { color: tokens.textSoft }]}>Detail item tidak tersedia.</Text>}
      </Section>

      <Section title="Pembayaran">
        <Info label="Metode pembayaran" value={paymentMethodLabel(value.payment_method)} icon="creditcard" />
        <Info label="Jenis pembayaran" value={value.payment_mode === 'dp' ? 'DP' : value.payment_mode === 'full' ? 'Lunas penuh' : null} icon="wallet.bifold" />
        <Info label="Nomor invoice" value={value.invoice_number} icon="doc.text" />
        <Info label="Referensi pembayaran" value={value.payment_reference} icon="number" />
        <Money label="Subtotal" value={value.subtotal ?? value.items.reduce((sum, item) => sum + Number(item.subtotal ?? item.quantity * item.price), 0)} />
        {!!value.discount && <Money label="Diskon" value={-Math.abs(value.discount)} />}
        {!!value.tax && <Money label="Pajak" value={value.tax} />}
        {!!value.service && <Money label="Biaya layanan" value={value.service} />}
        <Money label="Total tagihan" value={total} strong />
        <Money label="Dibayar" value={value.paid_amount ?? 0} positive />
        <Money label="Sisa pembayaran" value={remaining} strong warning={remaining > 0} />
        {!!value.change_amount && <Money label="Kembalian" value={value.change_amount} />}
      </Section>
      {error ? <Text style={[styles.error, { color: palette.danger }]}>{error}</Text> : null}
    </View> : null}
  </AppBottomSheet>;
}

function StatusBadge({ status }: { status?: string }) {
  const { palette, tokens } = useTheme();
  const color = status === 'completed' ? palette.success : status === 'cancelled' ? palette.danger : status === 'paid' ? palette.primary : palette.warning;
  const bg = status === 'completed' ? tokens.successSoft : status === 'cancelled' ? tokens.dangerSoft : status === 'paid' ? tokens.primarySoft : `${palette.warning}18`;
  return <View style={[styles.statusBadge, { backgroundColor: bg }]}><Text style={[styles.statusText, { color }]}>{statusLabel(status)}</Text></View>;
}
function Section({ title, children }: { title: string; children: ReactNode }) { const { tokens } = useTheme(); return <View style={styles.section}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><AppCard padding={10} radius={7} tone="card" style={styles.sectionCard}>{children}</AppCard></View>; }
function Info({ label, value, icon }: { label: string; value?: string | null; icon: string }) { const { palette, tokens } = useTheme(); return <View style={[styles.info, { borderBottomColor: tokens.borderSoft }]}><SymbolView name={{ ios: icon as any, android: 'info', web: 'info' }} size={14} tintColor={palette.primary} /><View style={styles.infoCopy}><Text style={[styles.infoLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.infoValue, { color: tokens.foreground }]}>{value || '—'}</Text></View></View>; }
function Money({ label, value, strong = false, positive = false, warning = false }: { label: string; value: number; strong?: boolean; positive?: boolean; warning?: boolean }) { const { palette, tokens } = useTheme(); const color = positive ? palette.success : warning ? palette.warning : tokens.foreground; return <View style={[styles.moneyRow, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.moneyLabel, { color: tokens.textSoft }, strong && styles.strong]}>{label}</Text><Text style={[styles.moneyValue, { color }, strong && styles.strong]}>{formatRupiah(value)}</Text></View>; }

const styles = StyleSheet.create({ sheet: { paddingHorizontal: 13, borderTopLeftRadius: 16, borderTopRightRadius: 16 }, content: { paddingTop: 8, paddingBottom: 18 }, sections: { gap: 10 }, hero: { flexDirection: 'row', alignItems: 'center', gap: 8 }, heroIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, heroCopy: { flex: 1, minWidth: 0, gap: 2 }, invoice: { fontSize: 11, fontWeight: '900' }, heroMeta: { fontSize: 8 }, statusBadge: { maxWidth: 112, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 5 }, statusText: { fontSize: 8, fontWeight: '800' }, section: { gap: 5 }, sectionTitle: { fontSize: 10, fontWeight: '800' }, sectionCard: { gap: 0 }, info: { minHeight: 35, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 4 }, infoCopy: { flex: 1, minWidth: 0, gap: 1 }, infoLabel: { fontSize: 8 }, infoValue: { fontSize: 9, lineHeight: 14, fontWeight: '600' }, itemRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 6 }, itemCopy: { flex: 1, minWidth: 0, gap: 2 }, itemName: { fontSize: 9, fontWeight: '700' }, itemMeta: { fontSize: 8 }, itemTotal: { maxWidth: '42%', fontSize: 9, fontWeight: '800', textAlign: 'right' }, moneyRow: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 4 }, moneyLabel: { flex: 1, fontSize: 8 }, moneyValue: { fontSize: 9, fontWeight: '700', textAlign: 'right' }, strong: { fontWeight: '900' }, loading: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 8 }, muted: { fontSize: 9, lineHeight: 14 }, error: { fontSize: 9, lineHeight: 14 }, });
