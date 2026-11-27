import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { createManualReceivable } from '../services/receivable.service';
import type { ReceivableForm } from '../types/receivable.types';
import { formatReceivableAmountInput, formatReceivableCurrency } from '../utils/receivable.utils';

type Dialog = { kind: 'confirm' | 'success' | 'error' | 'warning'; title: string; description: string } | null;
const blankForm = (): ReceivableForm => ({ customer_name: '', source_label: '', reference_no: '', transaction_date: new Date().toISOString().slice(0, 10), due_date: '', amount: '', description: '' });

export function CreateReceivableSheet({ visible, onClose, onSaved }: { visible: boolean; onClose: () => void; onSaved: () => void }) {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [form, setForm] = useState(blankForm);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);

  const closeSheet = () => {
    if (saving) return;
    setForm(blankForm());
    setDialog(null);
    onClose();
  };

  const closeDialog = () => {
    const saved = dialog?.kind === 'success';
    setDialog(null);
    if (saved) {
      setForm(blankForm());
      onClose();
      onSaved();
    }
  };

  const requestSave = () => {
    if (!form.customer_name.trim() || !form.transaction_date || Number(form.amount) <= 0) {
      setDialog({ kind: 'warning', title: 'Data belum lengkap', description: 'Isi nama pelanggan, tanggal transaksi, dan nominal piutang.' });
      return;
    }
    setDialog({ kind: 'confirm', title: 'Simpan piutang manual?', description: `${form.customer_name} · ${formatReceivableCurrency(Number(form.amount))}. Data dicatat terpisah dari piutang transaksi operasional.` });
  };

  const save = async () => {
    if (!token) return;
    setSaving(true);
    try {
      await createManualReceivable(token, form);
      setDialog({ kind: 'success', title: 'Piutang tersimpan', description: 'Piutang manual berhasil dicatat dan akan tampil di daftar piutang.' });
    } catch (cause) {
      setDialog({ kind: 'error', title: 'Piutang gagal disimpan', description: cause instanceof Error ? cause.message : 'Periksa data yang diisi lalu coba lagi.' });
    } finally {
      setSaving(false);
    }
  };

  return <>
    <AppBottomSheet
      visible={visible}
      onClose={closeSheet}
      title="Catat Piutang Manual"
      subtitle="Untuk tagihan di luar transaksi penjualan unit."
      maxHeight="92%"
      scrollable
      contentContainerStyle={styles.content}
      stickyFooter={<View style={styles.footer}>
        <View style={styles.footerSummary}><Text style={[styles.caption, { color: tokens.textSoft }]}>Nilai piutang</Text><Text numberOfLines={1} style={[styles.footerAmount, { color: palette.primary }]}>{formatReceivableCurrency(Number(form.amount))}</Text></View>
        <AppButton title="Batal" size="small" variant="outline" textStyle={styles.buttonLabel} disabled={saving} onPress={closeSheet} style={styles.footerButton} />
        <AppButton title="Simpan" size="small" loading={saving} onPress={requestSave} style={styles.footerButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonLabel, { color: palette.primaryForeground }]}>Simpan</Text></View></AppButton>
      </View>}
    >
      <View style={[styles.section, { borderBottomColor: tokens.borderSoft }]}>
        <SectionHeading title="Informasi Tagihan" description="Tentukan pihak yang berutang dan asal tagihan." />
        <AppTextInput label="Pelanggan / pihak" labelStyle={styles.label} required value={form.customer_name} onChangeText={(value) => setForm({ ...form, customer_name: value })} placeholder="Nama pelanggan atau pihak terkait" />
        <AppTextInput label="Sumber piutang" labelStyle={styles.label} value={form.source_label} onChangeText={(value) => setForm({ ...form, source_label: value })} placeholder="Contoh: Tagihan jasa, pinjaman" />
        <AppTextInput label="Nomor referensi" labelStyle={styles.label} value={form.reference_no} onChangeText={(value) => setForm({ ...form, reference_no: value })} placeholder="Opsional" />
      </View>
      <View style={[styles.section, { borderBottomColor: tokens.borderSoft }]}>
        <SectionHeading title="Tanggal dan Nilai" description="Tanggal jatuh tempo dapat diisi bila sudah ditentukan." />
        <AppDatePicker label="Tanggal piutang" required value={form.transaction_date} onChange={(value) => setForm({ ...form, transaction_date: value })} />
        <AppDatePicker label="Jatuh tempo" value={form.due_date} onChange={(value) => setForm({ ...form, due_date: value })} />
        <AppTextInput label="Nominal piutang" labelStyle={styles.label} required value={formatReceivableAmountInput(form.amount)} onChangeText={(value) => setForm({ ...form, amount: value.replace(/\D/g, '') })} keyboardType="number-pad" textAlign="right" placeholder="0" leading={<Text style={[styles.currency, { color: tokens.textSoft }]}>Rp</Text>} />
        <AppTextArea label="Keterangan" labelStyle={styles.label} value={form.description} onChangeText={(value) => setForm({ ...form, description: value })} minHeight={72} placeholder="Catatan tambahan (opsional)" />
      </View>
    </AppBottomSheet>
    <AppConfirmDialog visible={Boolean(dialog)} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.kind === 'success' ? 'success' : dialog?.kind === 'error' ? 'danger' : dialog?.kind === 'warning' ? 'warning' : 'primary'} icon={dialog?.kind === 'success' ? 'checkmark' : dialog?.kind === 'error' ? 'info' : dialog?.kind === 'warning' ? 'warning' : 'publish'} confirmLabel={dialog?.kind === 'confirm' ? 'Ya, simpan' : 'Mengerti'} showCancelButton={dialog?.kind === 'confirm'} busy={saving} onClose={closeDialog} onConfirm={dialog?.kind === 'confirm' ? () => void save() : closeDialog} />
  </>;
}

function SectionHeading({ title, description }: { title: string; description: string }) { const { palette, tokens } = useTheme(); return <View style={styles.heading}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={15} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{description}</Text></View></View>; }

const styles = StyleSheet.create({ content: { gap: 10, paddingBottom: 12 }, footer: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 2 }, footerSummary: { flex: 1, minWidth: 0, gap: 2 }, footerAmount: { fontSize: 9, fontWeight: '900' }, footerButton: { minHeight: 35, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonLabel: { fontSize: 9, fontWeight: '800' }, section: { gap: 9, paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth }, heading: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120,130,150,.18)' }, icon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { flex: 1, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 13 }, label: { fontSize: 10 }, currency: { fontSize: 10, fontWeight: '800' } });
