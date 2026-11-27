import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import { STOCK_IN_REASON_OPTIONS } from '../utils/stock-in.utils';
import type { StockInReason } from '../types/stock-in.types';

type Props = { reason: StockInReason; onReasonChange: (value: StockInReason) => void; movementDate: string; onDateChange: (value: string) => void; reference: string; onReferenceChange: (value: string) => void; note: string; onNoteChange: (value: string) => void; disabled?: boolean };

export function StockInTransactionFields({ reason, onReasonChange, movementDate, onDateChange, reference, onReferenceChange, note, onNoteChange, disabled = false }: Props) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={11} radius={8} style={styles.card}>
    <View style={styles.heading}>
      <View style={[styles.headingIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={15} tintColor={palette.primary} /></View>
      <View style={styles.headingCopy}><Text style={[styles.title, { color: tokens.foreground }]}>Detail Penerimaan</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Lengkapi tanggal, sumber, dan referensi transaksi.</Text></View>
    </View>
    <AppDatePicker label="Tanggal" value={movementDate} onChange={onDateChange} placeholder="Pilih tanggal (opsional)" disabled={disabled} />
    <AppSearchableSelect label="Sumber" required options={STOCK_IN_REASON_OPTIONS} value={reason} onValueChange={(value) => onReasonChange(value as StockInReason)} placeholder="Pilih sumber penerimaan" disabled={disabled} />
    <AppTextInput label="No. referensi" value={reference} onChangeText={onReferenceChange} placeholder="Contoh: PO-2026-0001" editable={!disabled} autoCapitalize="characters" />
    <AppTextArea label="Catatan" value={note} onChangeText={onNoteChange} placeholder="Tambahkan catatan penerimaan..." minHeight={72} editable={!disabled} />
  </AppCard>;
}

const styles = StyleSheet.create({ card: { gap: 13 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 1 }, headingIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 11, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 } });
