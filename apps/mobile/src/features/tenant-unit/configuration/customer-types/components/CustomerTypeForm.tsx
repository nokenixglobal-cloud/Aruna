import { StyleSheet, Text, View } from 'react-native';
import { AppCheckbox } from '@/components/ui/forms/AppCheckbox';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import type { CustomerTypeDraft } from '../types/customer-type.types';

export function CustomerTypeForm({ draft, onChange, contextName, error }: { draft: CustomerTypeDraft; onChange: (next: CustomerTypeDraft) => void; contextName: string; error?: string }) {
  const { palette, tokens } = useTheme();
  const update = <K extends keyof CustomerTypeDraft>(key: K, value: CustomerTypeDraft[K]) => onChange({ ...draft, [key]: value });
  return <View style={styles.form}>
    <SectionTitle title="Identitas Customer Type" caption={`Informasi pelanggan ${contextName}.`} />
    <View style={styles.fields}>
      <AppTextInput label="Nama" required value={draft.name} onChangeText={(value) => update('name', value)} placeholder="Contoh: Retail, Grosir, VIP" />
      <AppTextInput label="Kode" value={draft.code} onChangeText={(value) => update('code', value.toUpperCase())} placeholder="Contoh: RETAIL" autoCapitalize="characters" />
      <AppTextArea label="Deskripsi" value={draft.description} onChangeText={(value) => update('description', value)} placeholder="Deskripsi Customer Type" minHeight={72} />
    </View>
    <SectionTitle title="Ketentuan Komersial" caption="Ketentuan awal untuk transaksi pelanggan." />
    <View style={styles.fields}>
      <AppTextInput label="Default Diskon (%)" value={draft.defaultDiscount} onChangeText={(value) => update('defaultDiscount', value.replace(/[^\d.,]/g, ''))} placeholder="0" keyboardType="decimal-pad" style={styles.numeric} />
      <AppTextInput label="Limit Kredit (Rp)" value={draft.creditLimit ? Number(draft.creditLimit).toLocaleString('id-ID') : ''} onChangeText={(value) => update('creditLimit', value.replace(/\D/g, ''))} placeholder="0" keyboardType="number-pad" style={styles.numeric} />
      <AppTextInput label="Jatuh Tempo (Hari)" value={draft.paymentTerm} onChangeText={(value) => update('paymentTerm', value.replace(/\D/g, ''))} placeholder="0" keyboardType="number-pad" style={styles.numeric} />
    </View>
    <AppCheckbox checked={draft.isActive} onChange={(checked) => update('isActive', checked)} label={<View style={styles.statusCopy}><Text style={[styles.statusTitle, { color: tokens.foreground }]}>Customer Type aktif</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Tipe aktif dapat dipilih pada data pelanggan dan transaksi.</Text></View>} />
    {!!error && <Text style={[styles.error, { color: palette.danger }]}>{error}</Text>}
  </View>;
}

function SectionTitle({ title, caption }: { title: string; caption: string }) {
  const { tokens } = useTheme();
  return <View style={[styles.sectionTitle, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.sectionHeading, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>{caption}</Text></View>;
}

const styles = StyleSheet.create({ form: { gap: 13, paddingBottom: 8 }, fields: { gap: 13 }, sectionTitle: { gap: 2, marginTop: 4, paddingBottom: 3, borderBottomWidth: StyleSheet.hairlineWidth }, sectionHeading: { fontSize: 12, fontWeight: '800' }, sectionCaption: { fontSize: 9, lineHeight: 13 }, numeric: { textAlign: 'right', fontVariant: ['tabular-nums'] }, statusCopy: { gap: 2 }, statusTitle: { fontSize: 11, lineHeight: 16, fontWeight: '600' }, error: { fontSize: 11, lineHeight: 16 } });
