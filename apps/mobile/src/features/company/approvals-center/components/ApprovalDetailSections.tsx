import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { ApprovalDomainSection } from '../types/approval.types';
import { formatApprovalValue } from '../utils/approval.utils';

export function ApprovalDetailSections({ sections }: { sections: ApprovalDomainSection[] }) {
  const { palette, tokens } = useTheme();
  if (!sections.length) return <AppCard padding={12} radius={8}><Text style={[styles.empty, { color: tokens.textSoft }]}>Detail khusus untuk jenis pengajuan ini belum tersedia. Informasi pengajuan dan metadata approval tetap ditampilkan.</Text></AppCard>;
  return <View style={styles.list}>{sections.map((section) => <AppCard key={section.title} padding={12} radius={8} style={styles.card}>
    <View style={[styles.heading, { borderBottomColor: tokens.borderSoft }]}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'square.grid.2x2', android: 'view_agenda', web: 'view_agenda' }} size={15} tintColor={palette.primary} /></View><Text style={[styles.title, { color: tokens.foreground }]}>{section.title}</Text></View>
    {section.fields.map((field, index) => <View key={`${section.title}-${field.label}`} style={[styles.row, index < section.fields.length - 1 && { borderBottomColor: tokens.borderSoft, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <Text style={[styles.label, { color: tokens.textSoft }]}>{field.label}</Text>
      <Text style={[styles.value, { color: tokens.foreground }]}>{formatApprovalValue(field.value)}</Text>
    </View>)}
  </AppCard>)}</View>;
}

const styles = StyleSheet.create({ list: { gap: 8 }, card: { gap: 0 }, heading: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 8, marginBottom: 2 }, icon: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, title: { fontSize: 10, fontWeight: '900' }, row: { gap: 3, paddingVertical: 7 }, label: { fontSize: 8, fontWeight: '700' }, value: { fontSize: 10, lineHeight: 15, fontWeight: '600' }, empty: { fontSize: 9, lineHeight: 14 } });
