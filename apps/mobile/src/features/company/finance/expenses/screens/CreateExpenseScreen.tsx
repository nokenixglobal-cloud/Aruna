import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppUploadDocumentField } from '@/components/ui/forms/AppUploadDocumentField';
import type { AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useTheme } from '@/theme';
import { useExpenseForm } from '../hooks';
import { ExpenseModuleLayout } from '../components';
import { formatExpenseAmountInput, formatExpenseCurrency, expenseRequestLabel } from '../utils/expense.utils';

export function CreateExpenseScreen() {
  const { palette, tokens } = useTheme();
  const form = useExpenseForm();
  const [proof, setProof] = useState<AppUploadAsset[]>([]);
  const [dialog, setDialog] = useState<{ title: string; description: string; tone?: 'success' | 'danger' | 'warning'; icon?: 'checkmark' | 'info' | 'warning' } | null>(null);
  const pickProof = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { setDialog({ title: 'Izin foto diperlukan', description: 'Izinkan akses galeri untuk melampirkan bukti transaksi.', tone: 'warning', icon: 'warning' }); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] as any, quality: 0.9 });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    setProof([{ uri: asset.uri, name: asset.fileName || `bukti-pengeluaran-${Date.now()}.jpg`, mimeType: asset.mimeType || 'image/jpeg', size: asset.fileSize, kind: 'image' }]);
  };
  const submit = async () => {
    if (!form.valid) { setDialog({ title: 'Data belum lengkap', description: form.exceedsCash ? 'Nominal pengeluaran melebihi saldo akun kas yang dipilih.' : form.exceedsBudget ? 'Nominal pengeluaran melebihi sisa anggaran item.' : 'Lengkapi sumber, pos anggaran, tanggal, akun kas, metode pembayaran, dan nominal.' }); return; }
    const success = await form.submit(proof[0] ?? null);
    if (success) setDialog({ title: 'Pengeluaran tersimpan', description: 'Transaksi pengeluaran berhasil dicatat.', tone: 'success', icon: 'checkmark' });
  };
  const closeDialog = () => {
    const wasSaved = dialog?.title === 'Pengeluaran tersimpan';
    setDialog(null);
    if (wasSaved) { form.reset(); setProof([]); router.replace('/dashboard/company/keuangan/pengeluaran' as any); }
  };
  const requestOptions = form.requests.map((request) => ({ value: request.id, label: expenseRequestLabel(request), description: [request.expense_category_name, request.expense_type_name].filter(Boolean).join(' · ') }));
  const sourceOptions = [{ value: 'request', label: 'Permintaan dana disetujui', description: 'Gunakan permintaan yang sudah disetujui.' }, { value: 'direct', label: 'Pengeluaran langsung', description: 'Pilih pos anggaran dan kategori secara langsung.' }];

  return <ExpenseModuleLayout title="Tambah Pengeluaran" subtitle="Catat pembayaran dari permintaan dana atau langsung." stickyFooter={<AppStickyActionCard style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>Nominal transaksi</Text><Text style={[styles.stickyAmount, { color: palette.primary }]}>{formatExpenseCurrency(form.amount)}</Text></View><AppButton title="Simpan" size="small" loading={form.submitting} disabled={!form.valid || form.loading} onPress={() => void submit()} style={styles.saveButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonLabel, { color: palette.primaryForeground }]}>Simpan</Text></View></AppButton></AppStickyActionCard>}>
    {form.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{form.error}</Text> : null}
    {form.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat data transaksi…</Text></View> : <>
      <View style={[styles.section, { borderBottomColor: tokens.borderSoft }]}>
        <SectionHeading icon="wallet.bifold" title="Sumber Transaksi" description="Pilih asal pencatatan pengeluaran." />
        <AppSearchableSelect label="Sumber Pengeluaran" labelStyle={styles.fieldLabel} value={form.source} options={sourceOptions} onValueChange={(value) => form.changeSource(value === 'direct' ? 'direct' : 'request')} placeholder="Pilih sumber" />
        {form.source === 'request' ? <>
          <AppSearchableSelect label="Permintaan Dana Disetujui" labelStyle={styles.fieldLabel} value={form.requestId} options={requestOptions} onValueChange={form.selectRequest} placeholder="Pilih permintaan dana" emptyMessage="Tidak ada permintaan dana disetujui." />
          {!form.requests.length ? <AppEmptyState title="Tidak ada permintaan siap diproses" description="Permintaan berstatus disetujui akan tersedia di sini." /> : null}
          {form.selectedRequest ? <View style={[styles.requestSummary, { borderColor: `${palette.success}30`, backgroundColor: `${palette.success}0D` }]}><View style={styles.requestHeader}><Text style={[styles.requestTitle, { color: tokens.foreground }]}>Permintaan Disetujui</Text><Text style={[styles.requestAmount, { color: palette.primary }]}>{formatExpenseCurrency(form.selectedRequest.amount)}</Text></View><Info label="Penerima" value={form.selectedRequest.receiver_name} /><Info label="Kategori / jenis" value={[form.selectedRequest.expense_category_name, form.selectedRequest.expense_type_name].filter(Boolean).join(' · ')} /><Info label="Invoice / referensi" value={form.selectedRequest.invoice_number} />{form.selectedRequest.bank_name || form.selectedRequest.bank_account ? <Info label="Rekening penerima" value={[form.selectedRequest.bank_name, form.selectedRequest.bank_account, form.selectedRequest.bank_account_name].filter(Boolean).join(' · ')} /> : null}</View> : null}
        </> : <>
          <AppSearchableSelect label="Pos Anggaran" labelStyle={styles.fieldLabel} required value={form.allocationId} options={form.allocations.map((row) => ({ value: row.id, label: row.name }))} onValueChange={form.selectAllocation} placeholder="Pilih alokasi anggaran" emptyMessage="Tidak ada alokasi dari anggaran aktif." />
          <AppSearchableSelect label="Kategori Pengeluaran" labelStyle={styles.fieldLabel} required value={form.categoryId} options={form.categoryOptions} onValueChange={form.selectCategory} placeholder="Pilih kategori" disabled={!form.allocationId} emptyMessage="Pilih alokasi anggaran terlebih dahulu." />
          <AppSearchableSelect label="Jenis Pengeluaran" labelStyle={styles.fieldLabel} required value={form.typeId} options={form.typeOptions} onValueChange={form.setTypeId} placeholder="Pilih jenis" disabled={!form.categoryId} emptyMessage="Tidak ada jenis anggaran untuk kategori ini." />
        </>}
        {form.selectedItem ? <View style={[styles.budgetSummary, { backgroundColor: tokens.surfaceSoft }]}><Metric label="Pagu anggaran" value={form.budgetAmount} /><Metric label="Realisasi" value={form.realizationAmount} /><Metric label="Sisa tersedia" value={form.availableAmount} accent /><Metric label="Nominal transaksi" value={form.amount} /></View> : null}
      </View>

      <View style={[styles.section, { borderBottomColor: tokens.borderSoft }]}>
        <SectionHeading icon="doc.text" title="Detail Pengeluaran" description="Lengkapi informasi pembayaran dan bukti transaksi." />
        <AppDatePicker label="Tanggal Pengeluaran" labelStyle={styles.fieldLabel} value={form.form.date} onChange={(date) => form.setForm((current) => ({ ...current, date }))} required />
        <AppTextInput label="Nominal" labelStyle={styles.fieldLabel} required value={formatExpenseAmountInput(form.form.amount)} onChangeText={(value) => form.setForm((current) => ({ ...current, amount: value.replace(/\D/g, '') }))} keyboardType="number-pad" textAlign="right" placeholder="0" helperText={form.exceedsCash ? `Melebihi saldo kas ${formatExpenseCurrency(form.cashBalance)}.` : form.exceedsBudget ? `Melebihi sisa anggaran ${formatExpenseCurrency(form.availableAmount)}.` : undefined} error={form.exceedsCash || form.exceedsBudget ? 'Nominal melebihi batas tersedia.' : undefined} />
        <AppTextInput label="No. Bukti / Invoice" labelStyle={styles.fieldLabel} value={form.form.reference_no} onChangeText={(reference_no) => form.setForm((current) => ({ ...current, reference_no }))} placeholder="Nomor bukti atau invoice" />
        <AppTextArea label="Keterangan" labelStyle={styles.fieldLabel} value={form.form.description} onChangeText={(description) => form.setForm((current) => ({ ...current, description }))} minHeight={72} placeholder="Keterangan transaksi" />
        <AppSearchableSelect label="Akun Kas" labelStyle={styles.fieldLabel} required value={form.form.cash_account_id} options={form.accounts.map((account) => ({ value: account.id, label: account.name }))} onValueChange={(cash_account_id) => form.setForm((current) => ({ ...current, cash_account_id }))} placeholder="Pilih akun kas" emptyMessage="Belum ada akun kas aktif." />
        {form.form.cash_account_id ? <Text style={[styles.balanceHint, { color: tokens.textSoft }]}>Saldo tersedia: {formatExpenseCurrency(form.cashBalance)}</Text> : null}
        <AppSearchableSelect label="Metode Pembayaran" labelStyle={styles.fieldLabel} required value={form.form.payment_method_code} options={form.methods.map((method) => ({ value: method.code, label: method.name }))} onValueChange={(payment_method_code) => form.setForm((current) => ({ ...current, payment_method_code }))} placeholder="Pilih metode pembayaran" emptyMessage="Belum ada metode pembayaran aktif." />
        <AppUploadDocumentField label="Bukti Pembayaran" labelStyle={styles.fieldLabel} buttonLabel={proof.length ? 'Ganti bukti' : 'Pilih gambar bukti'} acceptLabel="Gambar JPG atau PNG" value={proof} onPick={pickProof} onRemove={() => setProof([])} maxFiles={1} />
      </View>
    </>}
    <AppConfirmDialog visible={Boolean(dialog)} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.tone ?? 'warning'} icon={dialog?.icon ?? 'warning'} confirmLabel="OK" showCancelButton={false} onClose={closeDialog} onConfirm={closeDialog} />
  </ExpenseModuleLayout>;
}

function SectionHeading({ icon, title, description }: { icon: 'wallet.bifold' | 'doc.text'; title: string; description: string }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.sectionHeading}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={icon === 'wallet.bifold' ? { ios: 'wallet.bifold', android: 'account_balance_wallet', web: 'account_balance_wallet' } : { ios: 'doc.text', android: 'description', web: 'description' }} size={16} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{description}</Text></View></View>;
}

function Info({ label, value }: { label: string; value?: string | null }) { const { tokens } = useTheme(); return <View style={styles.infoRow}><Text style={[styles.infoLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.infoValue, { color: tokens.foreground }]}>{value || '-'}</Text></View>; }
function Metric({ label, value, accent = false }: { label: string; value: number; accent?: boolean }) { const { palette, tokens } = useTheme(); return <View style={styles.metric}><Text style={[styles.metricLabel, { color: tokens.textSoft }]}>{label}</Text><Text numberOfLines={1} style={[styles.metricValue, { color: accent ? palette.primary : tokens.foreground }]}>{formatExpenseCurrency(value)}</Text></View>; }

const styles = StyleSheet.create({ sticky: { gap: 8, paddingHorizontal: 9 }, stickyCopy: { flex: 1, gap: 2 }, stickyAmount: { fontSize: 10, fontWeight: '900' }, saveButton: { minHeight: 35, paddingHorizontal: 11, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonLabel: { fontSize: 9, fontWeight: '800' }, section: { gap: 9, paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120, 130, 150, .18)' }, sectionIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 10, fontWeight: '900' }, fieldLabel: { fontSize: 10 }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9 }, loading: { minHeight: 110, alignItems: 'center', justifyContent: 'center', gap: 7 }, requestSummary: { gap: 6, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, padding: 9 }, requestHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingBottom: 4 }, requestTitle: { fontSize: 9, fontWeight: '900' }, requestAmount: { fontSize: 10, fontWeight: '900' }, infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 }, infoLabel: { fontSize: 8 }, infoValue: { flex: 1, textAlign: 'right', fontSize: 8, fontWeight: '700' }, budgetSummary: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, borderRadius: 8, padding: 8 }, metric: { flex: 1, minWidth: '45%', gap: 3 }, metricLabel: { fontSize: 8 }, metricValue: { fontSize: 9, fontWeight: '900' }, balanceHint: { marginTop: -5, fontSize: 8 }, deleteActions: { flexDirection: 'row' } });
