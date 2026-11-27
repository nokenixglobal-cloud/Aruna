import { StyleSheet, Text, View } from 'react-native';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import type { ProductUnitDraft } from '../types/product-unit.types';

export function ProductUnitForm({ draft, onChange, contextName, mode, error }: { draft: ProductUnitDraft; onChange: (next: ProductUnitDraft) => void; contextName: string; mode: 'TENANT' | 'UNIT'; error?: string }) {
  const { palette } = useTheme();
  return <View style={styles.form}>
    <SectionTitle title="Informasi Satuan" caption={`${mode === 'TENANT' ? 'Satuan untuk katalog tenant' : 'Satuan khusus unit usaha'} ${contextName}.`} />
    <View style={styles.fields}>
      <AppTextInput label="Nama" required value={draft.name} onChangeText={(name) => onChange({ ...draft, name })} placeholder="Contoh: Kilogram, Pieces, Meter" />
      <AppTextInput label="Simbol" value={draft.symbol} onChangeText={(symbol) => onChange({ ...draft, symbol })} placeholder="Contoh: Kg, Pcs, M" autoCapitalize="characters" />
      <AppTextArea label="Keterangan" value={draft.description} onChangeText={(description) => onChange({ ...draft, description })} placeholder="Contoh: Satuan berat untuk produk" minHeight={76} />
    </View>
    {!!error && <Text style={[styles.error, { color: palette.danger }]}>{error}</Text>}
  </View>;
}

function SectionTitle({ title, caption }: { title: string; caption: string }) {
  const { tokens } = useTheme();
  return <View style={[styles.sectionTitle, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.sectionHeading, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>{caption}</Text></View>;
}

const styles = StyleSheet.create({ form: { gap: 13, paddingBottom: 8 }, fields: { gap: 13 }, sectionTitle: { gap: 2, marginTop: 4, paddingBottom: 3, borderBottomWidth: StyleSheet.hairlineWidth }, sectionHeading: { fontSize: 12, fontWeight: '800' }, sectionCaption: { fontSize: 9, lineHeight: 13 }, error: { fontSize: 11, lineHeight: 16 } });
