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
import { useTheme } from '@/theme';
import { TaxObligationLayout, TaxObligationRow } from '../components';
import { useTaxObligations } from '../hooks';
import { createTaxObligation, recordTaxPayment } from '../services/tax-obligation.service';
import type { TaxObligationForm, TaxObligationRecord, TaxPaymentForm } from '../types/tax-obligation.types';
import { formatTaxAmountInput, formatTaxCurrency, formatTaxDate, taxStatusLabel } from '../utils/tax-obligation.utils';

type Filter = 'ALL' | 'OPEN' | 'OVERDUE' | 'PAID';
type Dialog = { kind: 'confirm-create' | 'confirm-payment' | 'success' | 'error' | 'warning'; title: string; description: string; after?: 'create' | 'payment' } | null;
const emptyForm = (): TaxObligationForm => ({ tax_type_id: '', period: new Date().toISOString().slice(0, 7), due_date: '', reference_no: '', tax_base: '', amount: '', description: '' });
const emptyPayment = (): TaxPaymentForm => ({ cash_account_id: '', payment_date: new Date().toISOString().slice(0, 10), amount: '', reference_no: '', description: '' });

export function TaxObligationsScreen() {
  const workspace = useTaxObligations();
  const { palette, tokens } = useTheme();
  const [filter, setFilter] = useState<Filter>('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [detail, setDetail] = useState<TaxObligationRecord | null>(null);
  const [target, setTarget] = useState<TaxObligationRecord | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [payment, setPayment] = useState(emptyPayment);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const rows = useMemo(() => workspace.records.filter((row) => filter === 'ALL' || row.status === filter), [workspace.records, filter]);
  const selectedType = workspace.taxTypes.find((item) => item.id === form.tax_type_id);

  const openCreate = () => { setForm({ ...emptyForm(), tax_type_id: workspace.taxTypes[0]?.id ?? '' }); setCreateOpen(true); };
  const openPayment = (row: TaxObligationRecord) => { setDetail(null); setTarget(row); setPayment({ ...emptyPayment(), amount: String(row.outstanding_amount) }); setPaymentOpen(true); };
  const closeDialog = () => {
    const success = dialog?.kind === 'success';
    const after = dialog?.after;
    setDialog(null);
    if (success && after === 'create') setCreateOpen(false);
    if (success && after === 'payment') { setPaymentOpen(false); setTarget(null); }
    if (success) void workspace.reload(true);
  };

  const saveCreate = async () => {
    if (!workspace.token) return;
    setSaving(true);
    try {
      await createTaxObligation(workspace.token, form);
      setDialog({ kind: 'success', title: 'Kewajiban pajak dicatat', description: 'Data tersimpan menggunakan jenis pajak aktif dari Pengaturan Keuangan.', after: 'create' });
    } catch (cause) {
      setDialog({ kind: 'error', title: 'Gagal mencatat pajak', description: cause instanceof Error ? cause.message : 'Periksa data dan coba kembali.' });
    } finally { setSaving(false); }
  };
  const savePayment = async () => {
    if (!workspace.token || !target) return;
    setSaving(true);
    try {
      await recordTaxPayment(workspace.token, target.id, payment);
      setDialog({ kind: 'success', title: 'Pembayaran dicatat', description: 'Saldo kas/bank bertambah dan sisa kewajiban pajak sudah diperbarui.', after: 'payment' });
    } catch (cause) {
      setDialog({ kind: 'error', title: 'Pembayaran gagal', description: cause instanceof Error ? cause.message : 'Periksa data pembayaran lalu coba lagi.' });
    } finally { setSaving(false); }
  };

  return <TaxObligationLayout onRefresh={() => void workspace.reload(true)} refreshing={workspace.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>Jenis pajak mengikuti pengaturan aktif</Text><Text style={[styles.stickyTitle, { color: palette.primary }]}>Pajak & Kewajiban</Text></View><AppButton title="Tambah" size="small" disabled={!workspace.taxTypes.length} onPress={openCreate} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah</Text></View></AppButton></AppStickyActionCard>}>
    <View style={styles.metrics}><SummaryMetricCard label="Total Pajak Terutang" value={workspace.summary.outstanding} icon="creditcard" accentColor={palette.danger} currency compactCurrency /><SummaryMetricCard label="Nilai Jatuh Tempo" value={workspace.summary.overdue} icon="exclamationmark.triangle" accentColor={palette.warning} currency compactCurrency /><SummaryMetricCard label="Belum Dibayar" value={workspace.summary.openCount} icon="calendar" accentColor={palette.info} /><SummaryMetricCard label="Sudah Dibayar" value={workspace.summary.paidCount} icon="checkmark.circle" accentColor={palette.success} /></View>
    {workspace.taxTypes.length === 0 && !workspace.loading ? <View style={[styles.info, { backgroundColor: `${palette.warning}12` }]}><Text style={[styles.infoTitle, { color: palette.warning }]}>Belum ada jenis pajak aktif</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Tambahkan atau aktifkan jenis pajak melalui Pengaturan Keuangan. Pilihan di sini akan mengikuti pengaturan tersebut.</Text></View> : null}
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    <AppCard padding={10} radius={8} style={styles.listCard}><View style={styles.heading}><View style={[styles.headingIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={15} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.title, { color: tokens.foreground }]}>Daftar Kewajiban Pajak</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Jenis, kategori, kode, dan tarif bersumber dari pengaturan pajak</Text></View></View>
      <View style={styles.filters}>{(['ALL', 'OPEN', 'OVERDUE', 'PAID'] as Filter[]).map((value) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: filter === value }} onPress={() => setFilter(value)} style={[styles.filter, { backgroundColor: filter === value ? palette.primary : tokens.surfaceSoft, borderColor: filter === value ? palette.primary : tokens.borderSoft }]}><Text style={[styles.filterText, { color: filter === value ? palette.primaryForeground : tokens.textSoft }]}>{value === 'ALL' ? 'Semua' : taxStatusLabel(value)}</Text></Pressable>)}</View>
      {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat kewajiban pajak…</Text></View> : rows.length ? <View>{rows.map((row) => <TaxObligationRow key={row.id} row={row} onPress={() => setDetail(row)} />)}</View> : !workspace.error ? <AppEmptyState title="Belum ada kewajiban pajak" description="Catat kewajiban menggunakan jenis pajak aktif dari Pengaturan Keuangan." /> : null}
    </AppCard>

    <AppBottomSheet visible={Boolean(detail)} onClose={() => setDetail(null)} title="Detail Kewajiban Pajak" subtitle={detail ? `${detail.tax_name} · Masa ${detail.period}` : ''} maxHeight="78%">{detail ? <View style={styles.details}><Detail label="Kode / jenis" value={`${detail.tax_code} · ${detail.tax_type}`} /><Detail label="Kategori" value={detail.tax_category} /><Detail label="Tarif pengaturan" value={`${detail.tax_rate}%`} /><Detail label="Jatuh tempo" value={formatTaxDate(detail.due_date)} /><Detail label="Dasar pengenaan" value={formatTaxCurrency(detail.tax_base)} /><Detail label="Nilai kewajiban" value={formatTaxCurrency(detail.amount)} /><Detail label="Dibayar" value={formatTaxCurrency(detail.amount_paid)} /><Detail label="Sisa" value={formatTaxCurrency(detail.outstanding_amount)} accent /><Detail label="Status" value={taxStatusLabel(detail.status)} /><Detail label="Sumber" value={detail.source_type === 'MANUAL' ? 'Pencatatan manual' : 'Operasional'} /><Detail label="Keterangan" value={detail.description || '-'} />{detail.status !== 'PAID' ? <AppButton title="Catat Pembayaran" size="small" onPress={() => openPayment(detail)} style={styles.detailButton} /> : null}</View> : null}</AppBottomSheet>

    <AppBottomSheet visible={createOpen} onClose={() => { if (!saving) setCreateOpen(false); }} title="Catat Kewajiban Pajak" subtitle="Jenis pajak mengikuti pengaturan aktif." maxHeight="92%" scrollable contentContainerStyle={styles.sheetContent} stickyFooter={<View style={styles.sheetFooter}><View style={styles.footerSummary}><Text style={[styles.caption, { color: tokens.textSoft }]}>Tarif konfigurasi</Text><Text style={[styles.footerValue, { color: palette.primary }]}>{selectedType ? `${selectedType.rate}% · ${selectedType.name}` : 'Pilih jenis pajak'}</Text></View><AppButton title="Batal" size="small" variant="outline" disabled={saving} onPress={() => setCreateOpen(false)} style={styles.footerButton} /><AppButton title="Lanjutkan" size="small" disabled={!form.tax_type_id || !/^\d{4}-(0[1-9]|1[0-2])$/.test(form.period) || Number(form.amount) <= 0} onPress={() => setDialog({ kind: 'confirm-create', title: 'Simpan kewajiban pajak?', description: `${selectedType?.name ?? ''} · Masa ${form.period} · ${formatTaxCurrency(Number(form.amount))}` })} style={styles.footerButton} /> </View>}>
      <SectionHeading title="Jenis dan Masa Pajak" description="Pilih salah satu jenis aktif yang dikelola di Pengaturan Keuangan." /><AppSearchableSelect label="Jenis pajak" required value={form.tax_type_id} options={workspace.taxTypes.map((item) => ({ value: item.id, label: `${item.name} · ${item.code}`, description: `${item.category} / ${item.type} · Tarif ${item.rate}%` }))} onValueChange={(value) => setForm({ ...form, tax_type_id: value })} placeholder="Pilih jenis pajak" emptyMessage="Tidak ada jenis pajak aktif." /><AppTextInput label="Masa pajak" labelStyle={styles.label} required value={form.period} onChangeText={(value) => setForm({ ...form, period: value.replace(/[^\d-]/g, '').slice(0, 7) })} placeholder="YYYY-MM" keyboardType="numbers-and-punctuation" maxLength={7} /><AppDatePicker label="Jatuh tempo" value={form.due_date} onChange={(value) => setForm({ ...form, due_date: value })} /><AppTextInput label="Dasar pengenaan (opsional)" labelStyle={styles.label} value={formatTaxAmountInput(form.tax_base)} onChangeText={(value) => setForm({ ...form, tax_base: value.replace(/\D/g, '') })} keyboardType="number-pad" textAlign="right" leading={<Text style={[styles.caption, { color: tokens.textSoft }]}>Rp</Text>} /><AppTextInput label="Nilai kewajiban" labelStyle={styles.label} required value={formatTaxAmountInput(form.amount)} onChangeText={(value) => setForm({ ...form, amount: value.replace(/\D/g, '') })} keyboardType="number-pad" textAlign="right" leading={<Text style={[styles.caption, { color: tokens.textSoft }]}>Rp</Text>} /><AppTextInput label="Nomor referensi" labelStyle={styles.label} value={form.reference_no} onChangeText={(value) => setForm({ ...form, reference_no: value })} placeholder="Opsional" /><AppTextArea label="Keterangan" labelStyle={styles.label} value={form.description} onChangeText={(value) => setForm({ ...form, description: value })} minHeight={65} placeholder="PPh 21 saat ini dicatat manual sampai modul penggajian tersedia." />
    </AppBottomSheet>

    <AppBottomSheet visible={paymentOpen} onClose={() => { if (!saving) setPaymentOpen(false); }} title="Catat Pembayaran Pajak" subtitle={target?.tax_name} maxHeight="86%" scrollable contentContainerStyle={styles.sheetContent} stickyFooter={<View style={styles.sheetFooter}><View style={styles.footerSummary}><Text style={[styles.caption, { color: tokens.textSoft }]}>Sisa kewajiban</Text><Text style={[styles.footerValue, { color: palette.primary }]}>{formatTaxCurrency(target?.outstanding_amount ?? 0)}</Text></View><AppButton title="Batal" size="small" variant="outline" disabled={saving} onPress={() => setPaymentOpen(false)} style={styles.footerButton} /><AppButton title="Lanjutkan" size="small" disabled={!payment.cash_account_id || Number(payment.amount) <= 0 || Number(payment.amount) > Number(target?.outstanding_amount ?? 0)} onPress={() => setDialog({ kind: 'confirm-payment', title: 'Konfirmasi pembayaran pajak', description: `${target?.tax_name ?? ''} · ${formatTaxCurrency(Number(payment.amount))}` })} style={styles.footerButton} /></View>}>
      <AppSearchableSelect label="Akun kas / bank" required value={payment.cash_account_id} options={workspace.cashAccounts} onValueChange={(value) => setPayment({ ...payment, cash_account_id: value })} placeholder="Pilih akun penerima" emptyMessage="Belum ada akun kas aktif." /><AppDatePicker label="Tanggal pembayaran" required value={payment.payment_date} onChange={(value) => setPayment({ ...payment, payment_date: value })} /><AppTextInput label="Nominal dibayar" labelStyle={styles.label} required value={formatTaxAmountInput(payment.amount)} onChangeText={(value) => setPayment({ ...payment, amount: value.replace(/\D/g, '') })} keyboardType="number-pad" textAlign="right" leading={<Text style={[styles.caption, { color: tokens.textSoft }]}>Rp</Text>} /><AppTextInput label="Nomor referensi" labelStyle={styles.label} value={payment.reference_no} onChangeText={(value) => setPayment({ ...payment, reference_no: value })} placeholder="Opsional" /><AppTextArea label="Keterangan" labelStyle={styles.label} value={payment.description} onChangeText={(value) => setPayment({ ...payment, description: value })} minHeight={60} placeholder="Catatan pembayaran" />
    </AppBottomSheet>

    <AppConfirmDialog visible={dialog?.kind === 'confirm-create' || dialog?.kind === 'confirm-payment'} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone="primary" icon="publish" confirmLabel="Ya, lanjutkan" busy={saving} onClose={() => setDialog(null)} onConfirm={() => { if (dialog?.kind === 'confirm-create') void saveCreate(); if (dialog?.kind === 'confirm-payment') void savePayment(); }} />
    <AppConfirmDialog visible={dialog?.kind === 'success' || dialog?.kind === 'error' || dialog?.kind === 'warning'} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.kind === 'success' ? 'success' : dialog?.kind === 'error' ? 'danger' : 'warning'} icon={dialog?.kind === 'success' ? 'checkmark' : dialog?.kind === 'error' ? 'info' : 'warning'} showCancelButton={false} confirmLabel="Mengerti" onClose={closeDialog} onConfirm={closeDialog} />
  </TaxObligationLayout>;
}

function SectionHeading({ title, description }: { title: string; description: string }) { const { palette, tokens } = useTheme(); return <View style={styles.sectionHeading}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={15} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{description}</Text></View></View>; }
function Detail({ label, value, accent = false }: { label: string; value?: string | null; accent?: boolean }) { const { palette, tokens } = useTheme(); return <View style={[styles.detail, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.caption, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.detailValue, { color: accent ? palette.primary : tokens.foreground }]}>{value || '-'}</Text></View>; }

const styles = StyleSheet.create({ sticky: { gap: 7, paddingHorizontal: 8 }, stickyCopy: { flex: 1, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '900' }, stickyButton: { minHeight: 34, paddingHorizontal: 10, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 8, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, error: { fontSize: 9, lineHeight: 14 }, info: { gap: 4, borderRadius: 8, padding: 10 }, infoTitle: { fontSize: 9, fontWeight: '900' }, listCard: { gap: 6 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120,130,150,.18)' }, headingIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 }, filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, paddingVertical: 3 }, filter: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 }, filterText: { fontSize: 7, fontWeight: '800' }, loading: { minHeight: 85, justifyContent: 'center', alignItems: 'center', gap: 7 }, details: { gap: 0 }, detail: { gap: 3, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 }, detailValue: { fontSize: 10, fontWeight: '700' }, detailButton: { alignSelf: 'stretch', justifyContent: 'center', marginTop: 10 }, sheetContent: { gap: 10, paddingBottom: 12 }, sheetFooter: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 2 }, footerSummary: { flex: 1, minWidth: 0, gap: 2 }, footerValue: { fontSize: 8, fontWeight: '900' }, footerButton: { minHeight: 35, paddingHorizontal: 9, borderRadius: 7 }, label: { fontSize: 10 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120,130,150,.18)' }, sectionIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 } });
