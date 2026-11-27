import { StyleSheet, Text, View } from 'react-native';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import type { PaymentMethodDraft, PaymentMethodTypeOption } from '../types/payment-method.types';

export function PaymentMethodForm({ draft, onChange, options, contextName, error }: { draft: PaymentMethodDraft; onChange: (next: PaymentMethodDraft) => void; options: PaymentMethodTypeOption[]; contextName: string; error?: string }) {
  const { palette } = useTheme();
  const selectOptions = options.some((item) => item.value.toUpperCase() === draft.type.toUpperCase()) || !draft.type ? options : [...options, { value: draft.type, label: draft.type }];
  return <View style={styles.form}>
    <SectionTitle title="Informasi Metode" caption={`Tentukan tipe dan nama metode pembayaran.`} />
    <View style={styles.fields}>
      <AppSearchableSelect label="Tipe Metode" required options={selectOptions} value={draft.type} onValueChange={(type) => onChange({ ...draft, type })} placeholder="Pilih tipe metode" searchPlaceholder="Cari tipe metode..." emptyMessage="Tipe metode belum tersedia." />
      <AppTextInput label="Nama Metode" required value={draft.name} onChangeText={(name) => onChange({ ...draft, name })} placeholder="Contoh: Kas Kecil, Transfer Bank BCA, QRIS" />
    </View>
    <SectionTitle title="Keterangan" caption="Informasi tambahan untuk metode ini." />
    <View style={styles.fields}>
      <AppTextArea value={draft.description} onChangeText={(description) => onChange({ ...draft, description })} placeholder="Contoh: Digunakan untuk transaksi kas kecil..." minHeight={76} />
    </View>
    {!!error && <Text style={[styles.error, { color: palette.danger }]}>{error}</Text>}
  </View>;
}

function SectionTitle({ title, caption }: { title: string; caption: string }) {
  const { tokens } = useTheme();
  return <View style={[styles.sectionTitle, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.sectionHeading, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>{caption}</Text></View>;
}

const styles = StyleSheet.create({ form: { gap: 13, paddingBottom: 8 }, fields: { gap: 13 }, sectionTitle: { gap: 2, marginTop: 4, paddingBottom: 3, borderBottomWidth: StyleSheet.hairlineWidth }, sectionHeading: { fontSize: 12, fontWeight: '800' }, sectionCaption: { fontSize: 9, lineHeight: 13 }, error: { fontSize: 11, lineHeight: 16 } });
