import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';
import type { CustomerTypeRecord } from '../types/customer-type.types';
import { CustomerTypeRecordCard } from './CustomerTypeRecordCard';

export function CustomerTypeSection({ title, description, records, editable, busy, onEdit, onDelete }: { title: string; description: string; records: CustomerTypeRecord[]; editable: boolean; busy: boolean; onEdit: (record: CustomerTypeRecord) => void; onDelete: (record: CustomerTypeRecord) => void }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.section}>
    <View style={styles.heading}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'person.2', android: 'groups', web: 'groups' }} size={15} tintColor={palette.primary} /></View><View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.description, { color: tokens.textSoft }]}>{description}</Text></View><Text style={[styles.count, { color: tokens.textSoft }]}>{records.length}</Text></View>
    <View style={styles.records}>{records.map((record) => <CustomerTypeRecordCard key={record.id} record={record} editable={editable} busy={busy} onEdit={() => onEdit(record)} onDelete={() => onDelete(record)} />)}</View>
  </View>;
}

const styles = StyleSheet.create({ section: { gap: 6 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 }, icon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 11, fontWeight: '900' }, description: { fontSize: 8, lineHeight: 12 }, count: { fontSize: 8, fontWeight: '800' }, records: { gap: 6 } });
