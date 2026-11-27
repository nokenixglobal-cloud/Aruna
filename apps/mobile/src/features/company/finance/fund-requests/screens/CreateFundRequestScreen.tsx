import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppCheckbox } from '@/components/ui/forms/AppCheckbox';
import { AppUploadDocumentField } from '@/components/ui/forms/AppUploadDocumentField';
import type { AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { useFundRequestForm } from '../hooks';
import { FundRequestModuleLayout } from '../components';
import { formatFundRequestAmount, formatFundRequestCurrency, fundRequestPeriodLabel } from '../utils/fund-request.utils';

type DialogState = { title: string; description: string; tone?: 'primary' | 'danger' | 'success' | 'warning'; icon?: 'checkmark' | 'info' | 'warning'; requestId?: string };

export function CreateFundRequestScreen() {
  const params = useLocalSearchParams<{ budget?: string | string[]; item?: string | string[] }>();
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const initialBudget = Array.isArray(params.budget) ? params.budget[0] ?? '' : params.budget ?? '';
  const initialItem = Array.isArray(params.item) ? params.item[0] ?? '' : params.item ?? '';
  const form = useFundRequestForm(token, initialBudget, initialItem);
  const [attachment, setAttachment] = useState<AppUploadAsset[]>([]);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const pickAttachment = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { setDialog({ title: 'Izin galeri diperlukan', description: 'Izinkan akses galeri untuk melampirkan foto pendukung.', tone: 'warning', icon: 'warning' }); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] as any, quality: 0.9 });
    if (result.canceled || !result.assets[0]) return;
    const image = result.assets[0];
    setAttachment([{ uri: image.uri, name: image.fileName || `lampiran-permintaan-${Date.now()}.jpg`, mimeType: image.mimeType || 'image/jpeg', size: image.fileSize, kind: 'image' }]);
  };
  const closeDialog = () => {
    const submitted = dialog?.title === 'Permintaan dana diajukan';
    const id = submitted ? dialog?.requestId : undefined;
    setDialog(null);
    if (submitted) router.replace(id ? `/dashboard/company/keuangan/permintaan-dana/${id}` as any : '/dashboard/company/keuangan/permintaan-dana' as any);
  };
  const onSubmit = async () => {
    const validation = form.validate();
    if (validation) { setDialog({ title: 'Periksa pengajuan', description: validation, tone: 'warning', icon: 'warning' }); return; }
    const result = await form.submit(attachment[0] ?? null);
    if (result.error) setDialog({ title: 'Pengajuan gagal', description: result.error, tone: 'danger', icon: 'info' });
    else setDialog({ title: 'Permintaan dana diajukan', description: 'Pengajuan berhasil dikirim dan menunggu proses berikutnya.', tone: 'success', icon: 'checkmark', requestId: result.id });
  };
  const selectedPeriod = form.budget ? fundRequestPeriodLabel(form.budget.period_month, form.budget.period_year) : '';

  return <FundRequestModuleLayout title="Ajukan Permintaan Dana" subtitle="Pilih pos anggaran dan lengkapi kebutuhan pengajuan." stickyFooter={<AppStickyActionCard style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>Total termasuk pajak</Text><Text style={[styles.stickyAmount, { color: palette.primary }]}>{formatFundRequestCurrency(form.totalAmount)}</Text></View><AppButton title="Ajukan Dana" size="small" loading={form.submitting} disabled={!form.canShowForm || form.loading} onPress={() => void onSubmit()} style={styles.submitButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'paperplane.fill', android: 'send', web: 'send' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonLabel, { color: palette.primaryForeground }]}>Ajukan Dana</Text></View></AppButton></AppStickyActionCard>}>
    {form.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{form.error}</Text> : null}
    {form.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat anggaran dan aturan pengajuan…</Text></View> : <>
      <View style={[styles.section, { borderBottomColor: tokens.borderSoft }]}>
        <SectionHeading icon="wallet" title="Pos Anggaran" subtitle="Pilih anggaran aktif dan rincian item yang akan diajukan." />
        <AppSearchableSelect label="Anggaran" labelStyle={styles.fieldLabel} required value={form.budgetId} options={form.budgets.map((budget) => ({ value: budget.id, label: budget.name || 'Anggaran', description: fundRequestPeriodLabel(budget.period_month, budget.period_year) }))} onValueChange={form.selectBudget} placeholder="Pilih anggaran aktif" emptyMessage="Tidak ada anggaran aktif." />
        {selectedPeriod ? <Text style={[styles.periodHint, { color: tokens.textSoft }]}>Periode anggaran: {selectedPeriod}</Text> : null}
        {form.loadingBudget ? <View style={styles.inlineLoading}><ActivityIndicator color={palette.primary} size="small" /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat rincian anggaran…</Text></View> : null}
        {form.budgetId && form.budget && !form.loadingBudget ? <>
          <AppSearchableSelect label="Alokasi" labelStyle={styles.fieldLabel} required value={form.allocationId} options={form.allocations.map((row) => ({ value: row.id, label: row.name }))} onValueChange={form.selectAllocation} placeholder="Pilih company atau unit" emptyMessage="Tidak ada alokasi pada anggaran ini." />
          <AppSearchableSelect label="Kategori Pengeluaran" labelStyle={styles.fieldLabel} required value={form.categoryId} options={form.categoryOptions} onValueChange={form.selectCategory} placeholder="Pilih kategori" disabled={!form.allocationId} emptyMessage="Pilih alokasi terlebih dahulu." />
          <AppSearchableSelect label="Jenis Pengeluaran" labelStyle={styles.fieldLabel} required value={form.typeId} options={form.typeOptions} onValueChange={form.selectType} placeholder="Pilih jenis" disabled={!form.categoryId} emptyMessage="Tidak ada jenis anggaran untuk kategori ini." />
        </> : null}
        {form.selectedItem ? <View style={[styles.selectedItem, { backgroundColor: tokens.surfaceSoft }]}><Text style={[styles.itemName, { color: tokens.foreground }]}>{form.selectedItem.expense_type_name || 'Item Anggaran'}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{form.selectedItem.expense_category_name || 'Kategori'} · Sisa pagu {formatFundRequestCurrency(form.remainingBudget)}</Text></View> : null}
      </View>

      {form.canShowForm ? <View style={[styles.section, { borderBottomColor: tokens.borderSoft }]}>
        <SectionHeading icon="doc.text" title="Informasi Kebutuhan" subtitle="Isi nominal, penerima, metode pembayaran, dan bukti pendukung." />
        <AppTextInput label="Nominal Pengajuan" labelStyle={styles.fieldLabel} required value={formatFundRequestAmount(form.form.amount)} onChangeText={(value) => form.setForm((current) => ({ ...current, amount: value.replace(/\D/g, '') }))} keyboardType="number-pad" textAlign="right" placeholder="0" helperText={`Sisa pagu item ${formatFundRequestCurrency(form.remainingBudget)}. Nilai pajak tidak mengurangi pagu item.`} error={form.amount > form.remainingBudget ? 'Nominal melebihi sisa pagu.' : undefined} />
        {form.approvalLimits.length ? <View style={[styles.approvalHint, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'person.badge.key.fill', android: 'admin_panel_settings', web: 'admin_panel_settings' }} size={15} tintColor={palette.primary} /><Text style={[styles.approvalText, { color: tokens.textSoft }]}>{form.requiredApproval ? `Perlu persetujuan ${form.requiredApproval.name}` : 'Nominal berada dalam batas persetujuan yang tersedia.'}</Text></View> : null}
        <AppTextInput label="Nama Penerima" labelStyle={styles.fieldLabel} required value={form.form.receiver_name} onChangeText={(receiver_name) => form.setForm((current) => ({ ...current, receiver_name }))} placeholder="Nama penerima dana" />
        <AppTextInput label="No. HP Penerima" labelStyle={styles.fieldLabel} value={form.form.receiver_phone} onChangeText={(receiver_phone) => form.setForm((current) => ({ ...current, receiver_phone }))} keyboardType="phone-pad" placeholder="Nomor telepon" />
        <AppTextInput label="No. Invoice / Referensi" labelStyle={styles.fieldLabel} value={form.form.invoice_number} onChangeText={(invoice_number) => form.setForm((current) => ({ ...current, invoice_number }))} placeholder="Nomor invoice (opsional)" />
        <AppTextArea label="Keterangan" labelStyle={styles.fieldLabel} value={form.form.description} onChangeText={(description) => form.setForm((current) => ({ ...current, description }))} minHeight={72} placeholder="Jelaskan kebutuhan dana" />
        <AppSearchableSelect label="Metode Pembayaran" labelStyle={styles.fieldLabel} required value={form.form.payment_method} options={[{ value: 'transfer', label: 'Transfer' }, { value: 'cash', label: 'Tunai' }]} onValueChange={(value) => form.setForm((current) => ({ ...current, payment_method: value === 'cash' ? 'cash' : 'transfer' }))} placeholder="Pilih metode" />
        {form.form.payment_method === 'transfer' ? <>
          <AppTextInput label="Nama Bank" labelStyle={styles.fieldLabel} required value={form.form.bank_name} onChangeText={(bank_name) => form.setForm((current) => ({ ...current, bank_name }))} placeholder="Contoh: BCA" />
          <AppTextInput label="Nomor Rekening" labelStyle={styles.fieldLabel} required value={form.form.bank_account} onChangeText={(bank_account) => form.setForm((current) => ({ ...current, bank_account }))} keyboardType="number-pad" placeholder="Nomor rekening penerima" />
          <AppTextInput label="Nama Pemilik Rekening" labelStyle={styles.fieldLabel} required value={form.form.bank_account_name} onChangeText={(bank_account_name) => form.setForm((current) => ({ ...current, bank_account_name }))} placeholder="Nama sesuai rekening" />
        </> : null}
        <View style={styles.taxToggle}><AppCheckbox checked={form.form.use_tax} onChange={(use_tax) => form.setForm((current) => ({ ...current, use_tax, tax_type_id: use_tax ? current.tax_type_id : '' }))} label={<View style={styles.taxCopy}><Text style={[styles.taxTitle, { color: tokens.foreground }]}>Tambahkan pajak</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Pajak dihitung di atas nominal pengajuan.</Text></View>} /></View>
        {form.form.use_tax ? <><AppSearchableSelect label="Jenis Pajak" labelStyle={styles.fieldLabel} required value={form.form.tax_type_id} options={form.taxTypes.map((tax) => ({ value: tax.id, label: tax.name, description: `${tax.category} · ${tax.rate}%` }))} onValueChange={(tax_type_id) => form.setForm((current) => ({ ...current, tax_type_id }))} placeholder="Pilih jenis pajak" emptyMessage="Tidak ada jenis pajak aktif." /><View style={[styles.taxSummary, { backgroundColor: tokens.surfaceSoft }]}><AmountLine label="Nominal pengajuan" value={form.amount} /><AmountLine label={`Pajak${form.selectedTaxType ? ` (${form.selectedTaxType.rate}%)` : ''}`} value={form.taxAmount} /><View style={[styles.totalLine, { borderTopColor: tokens.borderSoft }]}><Text style={[styles.totalLabel, { color: tokens.foreground }]}>Total pengajuan</Text><Text style={[styles.totalValue, { color: palette.primary }]}>{formatFundRequestCurrency(form.totalAmount)}</Text></View></View></> : null}
        <AppUploadDocumentField label="Lampiran Pendukung" labelStyle={styles.fieldLabel} buttonLabel={attachment.length ? 'Ganti lampiran' : 'Pilih gambar'} acceptLabel="Gambar JPG atau PNG" value={attachment} onPick={pickAttachment} onRemove={() => setAttachment([])} maxFiles={1} />
      </View> : null}
    </>}
    <AppConfirmDialog visible={Boolean(dialog)} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.tone ?? 'warning'} icon={dialog?.icon ?? 'warning'} confirmLabel="OK" showCancelButton={false} onClose={closeDialog} onConfirm={closeDialog} />
  </FundRequestModuleLayout>;
}

function SectionHeading({ icon, title, subtitle }: { icon: 'wallet' | 'doc.text'; title: string; subtitle: string }) { const { palette, tokens } = useTheme(); const symbol = icon === 'wallet' ? { ios: 'wallet.bifold' as const, android: 'account_balance_wallet' as const, web: 'account_balance_wallet' as const } : { ios: 'doc.text' as const, android: 'description' as const, web: 'description' as const }; return <View style={[styles.sectionHeading, { borderBottomColor: tokens.borderSoft }]}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={symbol} size={16} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{subtitle}</Text></View></View>; }
function AmountLine({ label, value }: { label: string; value: number }) { const { tokens } = useTheme(); return <View style={styles.amountLine}><Text style={[styles.caption, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.amountText, { color: tokens.foreground }]}>{formatFundRequestCurrency(value)}</Text></View>; }

const styles = StyleSheet.create({ sticky: { gap: 8, paddingHorizontal: 9 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyAmount: { fontSize: 10, fontWeight: '900' }, submitButton: { minHeight: 35, paddingHorizontal: 10, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonLabel: { fontSize: 8, fontWeight: '800' }, section: { gap: 9, paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 7, borderBottomWidth: StyleSheet.hairlineWidth }, sectionIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 10, fontWeight: '900' }, fieldLabel: { fontSize: 10 }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9 }, loading: { minHeight: 110, alignItems: 'center', justifyContent: 'center', gap: 7 }, inlineLoading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 5 }, periodHint: { marginTop: -4, fontSize: 8 }, selectedItem: { gap: 3, borderRadius: 8, padding: 8 }, itemName: { fontSize: 9, fontWeight: '900' }, approvalHint: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 8, padding: 8 }, approvalText: { flex: 1, fontSize: 8, lineHeight: 12 }, taxToggle: { paddingVertical: 3 }, taxCopy: { gap: 2 }, taxTitle: { fontSize: 9, fontWeight: '800' }, taxSummary: { gap: 7, borderRadius: 8, padding: 9 }, amountLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, amountText: { fontSize: 9, fontWeight: '700' }, totalLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 7 }, totalLabel: { fontSize: 9, fontWeight: '900' }, totalValue: { fontSize: 10, fontWeight: '900' } });
