import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { CreateReceivableSheet, ReceivableModuleLayout, ReceivableRecordRow } from '../components';
import { useReceivables } from '../hooks';
import { recordManualReceivablePayment } from '../services/receivable.service';
import type { ReceivablePaymentForm, ReceivableRecord } from '../types/receivable.types';
import { formatReceivableAmountInput, formatReceivableCurrency, formatReceivableDate, receivableStatusLabel } from '../utils/receivable.utils';

type Filter = 'ALL' | 'OPEN' | 'OVERDUE' | 'PAID';
type Dialog = { kind: 'confirm' | 'success' | 'error'; title: string; description: string } | null;
const emptyPayment = (): ReceivablePaymentForm => ({ cash_account_id: '', payment_date: new Date().toISOString().slice(0, 10), amount: '', reference_no: '', description: '' });

export function ReceivablesHomeScreen() {
  const workspace = useReceivables();
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [filter, setFilter] = useState<Filter>('ALL');
  const [target, setTarget] = useState<ReceivableRecord | null>(null);
  const [detail, setDetail] = useState<ReceivableRecord | null>(null);
  const [payment, setPayment] = useState(emptyPayment());
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState<Dialog>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const rows = useMemo(() => workspace.records.filter((row) => filter === 'ALL' || row.status === filter), [workspace.records, filter]);

  const openPayment = (row: ReceivableRecord) => { setDetail(null); setTarget(row); setPayment({ ...emptyPayment(), amount: String(row.outstanding_amount) }); setError(''); setPaymentOpen(true); };
  const confirmPayment = async () => {
    if (!token || !target || target.origin !== 'MANUAL') return;
    setSaving(true); setError('');
    try {
      await recordManualReceivablePayment(token, target.id, payment);
      setPaymentOpen(false); setTarget(null); setDialog({ kind: 'success', title: 'Pembayaran dicatat', description: 'Saldo akun kas bertambah dan sisa piutang sudah diperbarui.' });
      await workspace.reload(true);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Pembayaran gagal dicatat.';
      setError(message); setDialog({ kind: 'error', title: 'Pembayaran gagal', description: message });
    } finally { setSaving(false); }
  };

  return <ReceivableModuleLayout title="Piutang" subtitle="Tagihan operasional dan piutang manual perusahaan." onRefresh={() => void workspace.reload(true)} refreshing={workspace.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>Input tagihan di luar transaksi penjualan</Text><Text style={[styles.stickyTitle, { color: palette.primary }]}>Piutang Manual</Text></View><AppButton title="Piutang Manual" size="small" onPress={() => setCreateOpen(true)} style={styles.addButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah</Text></View></AppButton></AppStickyActionCard>}>
    <View style={styles.metrics}>
      <SummaryMetricCard label="Total Piutang Aktif" value={workspace.summary.outstanding} icon="creditcard" accentColor={palette.primary} currency compactCurrency />
      <SummaryMetricCard label="Nilai Jatuh Tempo" value={workspace.summary.overdue} icon="exclamationmark.triangle" accentColor={palette.danger} currency compactCurrency />
      <SummaryMetricCard label="Piutang Manual Aktif" value={workspace.summary.manualCount} icon="doc.text" accentColor={palette.info} />
      <SummaryMetricCard label="Piutang Operasional" value={workspace.summary.operationalCount} icon="doc.text" accentColor={palette.success} />
    </View>
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    <AppCard padding={10} radius={8} style={styles.listCard}>
      <View style={styles.heading}><View style={[styles.headingIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text.magnifyingglass', android: 'manage_search', web: 'manage_search' }} size={15} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.title, { color: tokens.foreground }]}>Daftar Piutang</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Operasional dari sisa penjualan unit, manual dicatat di sini</Text></View></View>
      <View style={styles.filters}>{(['ALL', 'OPEN', 'OVERDUE', 'PAID'] as Filter[]).map((value) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: filter === value }} onPress={() => setFilter(value)} style={[styles.filter, { backgroundColor: filter === value ? palette.primary : tokens.surfaceSoft, borderColor: filter === value ? palette.primary : tokens.borderSoft }]}><Text style={[styles.filterText, { color: filter === value ? palette.primaryForeground : tokens.textSoft }]}>{value === 'ALL' ? 'Semua' : receivableStatusLabel(value)}</Text></Pressable>)}</View>
      {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat piutang…</Text></View> : rows.length ? <View>{rows.map((row) => <ReceivableRecordRow key={row.id} row={row} onPress={() => setDetail(row)} />)}</View> : !workspace.error ? <AppEmptyState title="Belum ada piutang" description={filter === 'ALL' ? 'Sisa pembayaran transaksi operasional akan tampil otomatis. Piutang lainnya dapat dicatat manual.' : 'Tidak ada piutang untuk status ini.'} /> : null}
    </AppCard>

    <AppBottomSheet visible={Boolean(detail)} onClose={() => setDetail(null)} title="Detail Piutang" subtitle={detail?.customer_name} maxHeight="76%">
      {detail ? <View style={styles.details}><Detail label="Sumber" value={detail.origin === 'MANUAL' ? 'Input manual' : `Operasional · ${detail.unit_name || 'Unit usaha'}`} /><Detail label="Referensi" value={detail.reference_no || detail.source_label} /><Detail label="Tanggal transaksi" value={formatReceivableDate(detail.transaction_date)} /><Detail label="Jatuh tempo" value={formatReceivableDate(detail.due_date)} /><Detail label="Nilai piutang" value={formatReceivableCurrency(detail.amount)} /><Detail label="Sudah dibayar" value={formatReceivableCurrency(detail.amount_paid)} /><Detail label="Sisa piutang" value={formatReceivableCurrency(detail.outstanding_amount)} accent /><Detail label="Status" value={receivableStatusLabel(detail.status)} /><Detail label="Keterangan" value={detail.description || '-'} />
        {detail.origin === 'MANUAL' && detail.status !== 'PAID' ? <AppButton title="Catat Pembayaran" size="small" onPress={() => openPayment(detail)} style={styles.detailAction} /> : detail.origin === 'OPERATIONAL' ? <Text style={[styles.operationalNote, { color: tokens.textSoft, borderColor: tokens.borderSoft }]}>Data ini berasal dari transaksi unit. Status pembayaran dikelola melalui alur penjualan unit.</Text> : null}
      </View> : null}
    </AppBottomSheet>
    <AppBottomSheet visible={paymentOpen} onClose={() => { if (!saving) setPaymentOpen(false); }} title="Catat Pembayaran" subtitle={target?.customer_name} maxHeight="82%">
      {target ? <View style={styles.paymentForm}><View style={[styles.dueBanner, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.caption, { color: tokens.textSoft }]}>Sisa tagihan</Text><Text style={[styles.dueValue, { color: palette.primary }]}>{formatReceivableCurrency(target.outstanding_amount)}</Text></View><AppSearchableSelect label="Akun kas / bank" required value={payment.cash_account_id} options={workspace.cashAccounts} onValueChange={(value) => setPayment({ ...payment, cash_account_id: value })} placeholder="Pilih akun penerima" emptyMessage="Belum ada akun kas aktif." /><AppDatePicker label="Tanggal pembayaran" required value={payment.payment_date} onChange={(value) => setPayment({ ...payment, payment_date: value })} /><AppTextInput label="Nominal diterima" labelStyle={styles.fieldLabel} required value={formatReceivableAmountInput(payment.amount)} onChangeText={(value) => setPayment({ ...payment, amount: value.replace(/\D/g, '') })} keyboardType="number-pad" textAlign="right" leading={<Text style={[styles.caption, { color: tokens.textSoft }]}>Rp</Text>} /><AppTextInput label="Nomor referensi" labelStyle={styles.fieldLabel} value={payment.reference_no} onChangeText={(value) => setPayment({ ...payment, reference_no: value })} placeholder="Opsional" /><AppTextArea label="Keterangan" labelStyle={styles.fieldLabel} value={payment.description} onChangeText={(value) => setPayment({ ...payment, description: value })} minHeight={65} placeholder="Catatan pembayaran" />{error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text> : null}<AppButton title="Lanjutkan" size="small" disabled={!payment.cash_account_id || !payment.payment_date || Number(payment.amount) <= 0 || Number(payment.amount) > target.outstanding_amount} onPress={() => setDialog({ kind: 'confirm', title: 'Konfirmasi penerimaan', description: `Catat penerimaan ${formatReceivableCurrency(Number(payment.amount))} dari ${target.customer_name}?` })} /></View> : null}
    </AppBottomSheet>
    <AppConfirmDialog visible={dialog?.kind === 'confirm'} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone="primary" icon="publish" confirmLabel="Ya, catat" busy={saving} onClose={() => setDialog(null)} onConfirm={() => void confirmPayment()} />
    <AppConfirmDialog visible={dialog?.kind === 'success' || dialog?.kind === 'error'} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.kind === 'success' ? 'success' : 'danger'} icon={dialog?.kind === 'success' ? 'checkmark' : 'info'} showCancelButton={false} confirmLabel="Mengerti" onClose={() => setDialog(null)} onConfirm={() => setDialog(null)} />
    <CreateReceivableSheet visible={createOpen} onClose={() => setCreateOpen(false)} onSaved={() => void workspace.reload(true)} />
  </ReceivableModuleLayout>;
}

function Detail({ label, value, accent = false }: { label: string; value?: string | null; accent?: boolean }) { const { palette, tokens } = useTheme(); return <View style={[styles.detail, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.caption, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.detailValue, { color: accent ? palette.primary : tokens.foreground }]}>{value || '-'}</Text></View>; }

const styles = StyleSheet.create({ sticky: { gap: 7, paddingHorizontal: 8 }, stickyCopy: { flex: 1, gap: 2 }, caption: { fontSize: 8, lineHeight: 12 }, stickyTitle: { fontSize: 9, fontWeight: '900' }, addButton: { minHeight: 34, paddingHorizontal: 10, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 8, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, error: { fontSize: 9, lineHeight: 14 }, listCard: { gap: 6 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120,130,150,.18)' }, headingIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, paddingVertical: 3 }, filter: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 }, filterText: { fontSize: 7, fontWeight: '800' }, loading: { minHeight: 90, justifyContent: 'center', alignItems: 'center', gap: 7 }, details: { gap: 0 }, detail: { gap: 3, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 }, detailValue: { fontSize: 10, lineHeight: 14, fontWeight: '700' }, detailAction: { marginTop: 11 }, operationalNote: { marginTop: 11, padding: 9, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, fontSize: 8, lineHeight: 13 }, paymentForm: { gap: 9, paddingBottom: 6 }, dueBanner: { gap: 3, padding: 10, borderRadius: 8 }, dueValue: { fontSize: 12, fontWeight: '900' }, fieldLabel: { fontSize: 10 } });
