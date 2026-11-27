import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { CashBankModuleLayout } from '../components';
import { useCashBankAccounts } from '../hooks';
import { transferCash } from '../services/cash-bank.service';
import type { CashTransferValues } from '../types/cash-bank.types';
import { formatCashBankAmountInput, formatCashBankCurrency } from '../utils/cash-bank.utils';

type DialogState = { kind: 'confirm' | 'success' | 'error' | 'warning'; title: string; description: string } | null;
const blankTransfer = (): CashTransferValues => ({ transfer_date: new Date().toISOString().slice(0, 10), from_account_id: '', to_account_id: '', amount: '', description: '' });

export function CashTransferScreen() {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const accounts = useCashBankAccounts(token); const [form, setForm] = useState<CashTransferValues>(blankTransfer); const [saving, setSaving] = useState(false); const [dialog, setDialog] = useState<DialogState>(null);
  const update = <K extends keyof CashTransferValues>(key: K, value: CashTransferValues[K]) => setForm((current) => ({ ...current, [key]: value }));
  const source = accounts.accounts.find((item) => item.id === form.from_account_id);
  const submit = () => {
    if (!form.transfer_date || !form.from_account_id || !form.to_account_id || !Number(form.amount)) { setDialog({ kind: 'warning', title: 'Data belum lengkap', description: 'Isi tanggal, akun asal, akun tujuan, dan nominal transfer.' }); return; }
    if (form.from_account_id === form.to_account_id) { setDialog({ kind: 'warning', title: 'Akun tidak valid', description: 'Akun asal dan tujuan harus berbeda.' }); return; }
    if (Number(form.amount) > (source?.balance ?? 0)) { setDialog({ kind: 'warning', title: 'Saldo tidak mencukupi', description: `Saldo akun asal ${formatCashBankCurrency(source?.balance ?? 0)} lebih kecil dari nominal transfer.` }); return; }
    setDialog({ kind: 'confirm', title: 'Konfirmasi transfer', description: `Transfer ${formatCashBankCurrency(Number(form.amount))} dari ${source?.name ?? 'akun asal'} ke ${accounts.accounts.find((item) => item.id === form.to_account_id)?.name ?? 'akun tujuan'}?` });
  };
  const confirmTransfer = async () => {
    if (dialog?.kind !== 'confirm' || !token) return;
    setSaving(true);
    try { await transferCash(token, form); setDialog({ kind: 'success', title: 'Transfer berhasil', description: 'Mutasi keluar dan masuk sudah dicatat pada kedua akun.' }); }
    catch (cause) { setDialog({ kind: 'error', title: 'Transfer gagal', description: cause instanceof Error ? cause.message : 'Transfer belum dapat diproses. Silakan coba lagi.' }); }
    finally { setSaving(false); }
  };
  const closeDialog = () => { const success = dialog?.kind === 'success'; setDialog(null); if (success) { setForm(blankTransfer()); router.replace('/dashboard/company/keuangan/kas-bank' as any); } };
  const accountOptions = accounts.accounts.map((item) => ({ value: item.id, label: item.name, description: `${item.type} · saldo ${formatCashBankCurrency(item.balance)}` }));
  return <CashBankModuleLayout title="Transfer Antar Akun" subtitle="Pindahkan saldo kas atau bank antar akun perusahaan." onRefresh={() => void accounts.reload(true)} refreshing={accounts.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><View style={styles.totalCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>Nominal transfer</Text><Text style={[styles.amount, { color: palette.primary }]}>{formatCashBankCurrency(Number(form.amount))}</Text></View><AppButton title="Lanjutkan" size="small" loading={saving} onPress={submit} style={styles.saveButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonLabel, { color: palette.primaryForeground }]}>Transfer</Text></View></AppButton></AppStickyActionCard>}>
    {accounts.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{accounts.error}</Text> : null}
    {accounts.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat daftar akun…</Text></View> : accounts.accounts.length < 2 ? <Text style={[styles.error, { color: palette.warning }]}>Transfer memerlukan sedikitnya dua akun aktif.</Text> : <>
      <View style={[styles.section, { borderBottomColor: tokens.borderSoft }]}><SectionHeading title="Akun Transfer" description="Pilih sumber dan tujuan perpindahan saldo." /><AppSearchableSelect label="Akun Asal" labelStyle={styles.fieldLabel} required value={form.from_account_id} options={accountOptions} onValueChange={(value) => { update('from_account_id', value); if (form.to_account_id === value) update('to_account_id', ''); }} placeholder="Pilih akun asal" emptyMessage="Tidak ada akun aktif." /><AppSearchableSelect label="Akun Tujuan" labelStyle={styles.fieldLabel} required value={form.to_account_id} options={accountOptions.filter((item) => item.value !== form.from_account_id)} onValueChange={(value) => update('to_account_id', value)} placeholder="Pilih akun tujuan" disabled={!form.from_account_id} emptyMessage="Pilih akun asal terlebih dahulu." />{source ? <View style={[styles.balanceHint, { backgroundColor: tokens.surfaceSoft }]}><Text style={[styles.caption, { color: tokens.textSoft }]}>Saldo tersedia</Text><Text style={[styles.balance, { color: palette.primary }]}>{formatCashBankCurrency(source.balance)}</Text></View> : null}</View>
      <View style={[styles.section, { borderBottomColor: tokens.borderSoft }]}><SectionHeading title="Detail Transfer" description="Isi tanggal, nominal, dan catatan jika ada." /><AppDatePicker label="Tanggal Transfer" labelStyle={styles.fieldLabel} value={form.transfer_date} onChange={(value) => update('transfer_date', value)} required /><AppTextInput label="Nominal Transfer" labelStyle={styles.fieldLabel} required value={formatCashBankAmountInput(form.amount)} onChangeText={(value) => update('amount', value.replace(/\D/g, ''))} keyboardType="number-pad" textAlign="right" placeholder="0" leading={<Text style={[styles.rupiah, { color: tokens.textSoft }]}>Rp</Text>} /><AppTextArea label="Keterangan" labelStyle={styles.fieldLabel} value={form.description} onChangeText={(value) => update('description', value)} minHeight={72} placeholder="Catatan transfer (opsional)" /></View>
    </>}
    <AppConfirmDialog visible={Boolean(dialog)} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.kind === 'success' ? 'success' : dialog?.kind === 'error' ? 'danger' : dialog?.kind === 'confirm' ? 'primary' : 'warning'} icon={dialog?.kind === 'success' ? 'checkmark' : dialog?.kind === 'error' ? 'info' : dialog?.kind === 'confirm' ? 'publish' : 'warning'} confirmLabel={dialog?.kind === 'confirm' ? 'Ya, transfer' : 'OK'} showCancelButton={dialog?.kind === 'confirm'} busy={saving} onClose={closeDialog} onConfirm={dialog?.kind === 'confirm' ? () => void confirmTransfer() : closeDialog} />
  </CashBankModuleLayout>;
}
function SectionHeading({ title, description }: { title: string; description: string }) { const { palette, tokens } = useTheme(); return <View style={styles.sectionHeading}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }} size={16} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{description}</Text></View></View>; }
const styles = StyleSheet.create({ sticky: { gap: 8, paddingHorizontal: 9 }, totalCopy: { flex: 1, gap: 2 }, caption: { fontSize: 8, lineHeight: 12 }, amount: { fontSize: 10, fontWeight: '900' }, saveButton: { minHeight: 35, paddingHorizontal: 11, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonLabel: { fontSize: 9, fontWeight: '800' }, section: { gap: 9, paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120,130,150,.18)' }, sectionIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 10, fontWeight: '900' }, fieldLabel: { fontSize: 10 }, error: { fontSize: 9 }, loading: { minHeight: 110, justifyContent: 'center', alignItems: 'center', gap: 7 }, balanceHint: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 9, borderRadius: 8 }, balance: { fontSize: 9, fontWeight: '900' }, rupiah: { fontSize: 10, fontWeight: '800' } });
