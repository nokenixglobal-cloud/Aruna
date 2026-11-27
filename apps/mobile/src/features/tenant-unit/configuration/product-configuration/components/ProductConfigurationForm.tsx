import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import type { ProductConfigurationDraft } from '../types/product-configuration.types';

const ICON_OPTIONS = ['package', 'boxes', 'leaf', 'shirt', 'wrench', 'coffee', 'apple', 'box', 'shopping-bag', 'sparkles', 'tag', 'layers', 'cake-slice', 'carrot', 'milk']
  .map((value) => ({ label: value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()), value }));

export function ProductConfigurationForm({ draft, onChange, error, categoryName }: { draft: ProductConfigurationDraft; onChange: (draft: ProductConfigurationDraft) => void; error?: string; categoryName?: string }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.form}>
    {categoryName && <View style={[styles.parent, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'square.stack.3d.up', android: 'category', web: 'category' }} size={15} tintColor={palette.primary} /><View style={styles.parentCopy}><Text style={[styles.parentLabel, { color: tokens.textSoft }]}>KATEGORI INDUK</Text><Text numberOfLines={1} style={[styles.parentName, { color: tokens.foreground }]}>{categoryName}</Text></View></View>}
    <AppTextInput label="Nama" required value={draft.name} onChangeText={(name) => onChange({ ...draft, name })} placeholder="Contoh: Makanan & Minuman" />
    <AppTextInput label="Kode" value={draft.code} onChangeText={(code) => onChange({ ...draft, code })} placeholder="Dibuat otomatis dari nama jika kosong" autoCapitalize="characters" />
    <AppSearchableSelect label="Ikon" options={ICON_OPTIONS} value={draft.icon} onValueChange={(icon) => onChange({ ...draft, icon })} placeholder="Pilih ikon" searchPlaceholder="Cari ikon..." />
    <AppTextArea label="Deskripsi" value={draft.description} onChangeText={(description) => onChange({ ...draft, description })} placeholder="Keterangan singkat" minHeight={76} />
    {!!error && <Text style={[styles.error, { color: palette.danger }]}>{error}</Text>}
  </View>;
}

const styles = StyleSheet.create({ form: { gap: 12, paddingBottom: 8 }, parent: { flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 9, padding: 10 }, parentCopy: { flex: 1, gap: 2 }, parentLabel: { fontSize: 8, fontWeight: '800', letterSpacing: 0.6 }, parentName: { fontSize: 11, fontWeight: '800' }, error: { fontSize: 10, lineHeight: 15 } });
