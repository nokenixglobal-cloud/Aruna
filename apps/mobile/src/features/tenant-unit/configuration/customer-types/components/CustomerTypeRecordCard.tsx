import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { CustomerTypeRecord } from '../types/customer-type.types';
import { formatCustomerTypeCurrency } from '../utils/customer-type.utils';

export function CustomerTypeRecordCard({ record, editable, busy, onEdit, onDelete }: { record: CustomerTypeRecord; editable: boolean; busy?: boolean; onEdit: () => void; onDelete: () => void }) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={10} radius={9} style={[styles.card, { opacity: busy ? 0.55 : 1 }]}>
    <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'person.2', android: 'groups', web: 'groups' }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.copy}>
      <Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{record.name || 'Tanpa nama'}</Text>
      <View style={styles.metaRow}>{!!record.code && <Text numberOfLines={1} style={[styles.code, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>{record.code}</Text>}<Text style={[styles.status, { color: record.isActive ? palette.success : palette.warning }]}>{record.isActive ? 'Aktif' : 'Tidak aktif'}</Text></View>
      {!!record.description && <Text numberOfLines={2} style={[styles.description, { color: tokens.textSoft }]}>{record.description}</Text>}
      <View style={styles.terms}>
        <View style={[styles.term, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'percent', android: 'percent', web: 'percent' }} size={11} tintColor={palette.primary} /><Text style={[styles.termText, { color: tokens.textSoft }]}>Diskon <Text style={[styles.termValue, { color: tokens.foreground }]}>{record.defaultDiscount}%</Text></Text></View>
        <View style={[styles.term, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'creditcard', android: 'credit_card', web: 'credit_card' }} size={11} tintColor={palette.primary} /><Text style={[styles.termText, { color: tokens.textSoft }]}>Limit <Text style={[styles.termValue, { color: tokens.foreground }]}>{formatCustomerTypeCurrency(record.creditLimit)}</Text></Text></View>
        <View style={[styles.term, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }} size={11} tintColor={palette.primary} /><Text style={[styles.termText, { color: tokens.textSoft }]}>Tempo <Text style={[styles.termValue, { color: tokens.foreground }]}>{record.paymentTerm} hari</Text></Text></View>
      </View>
    </View>
    {editable && <AppActionMenuButton title="Aksi Customer Type" subtitle={record.name} items={[
      { key: 'edit', label: 'Ubah Customer Type', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: onEdit },
      { key: 'delete', label: 'Hapus Customer Type', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, onPress: onDelete, danger: true },
    ]} />}
  </AppCard>;
}

const styles = StyleSheet.create({ card: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, icon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8, marginTop: 1 }, copy: { flex: 1, minWidth: 0, gap: 4 }, name: { fontSize: 11, fontWeight: '900' }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, code: { maxWidth: 115, overflow: 'hidden', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2, fontSize: 7, fontWeight: '900' }, status: { fontSize: 8, fontWeight: '800' }, description: { fontSize: 8, lineHeight: 12 }, terms: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 2 }, term: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: StyleSheet.hairlineWidth, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 4 }, termText: { fontSize: 7 }, termValue: { fontSize: 7, fontWeight: '900' } });
