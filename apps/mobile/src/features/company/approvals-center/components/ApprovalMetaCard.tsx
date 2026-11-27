import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { ApprovalRequest } from '../types/approval.types';
import { approvalEntityLabel, formatApprovalDate, formatApprovalValue } from '../utils/approval.utils';

export function ApprovalMetaCard({ request }: { request: ApprovalRequest }) {
  const { palette, tokens } = useTheme();
  const rows = [
    ['ID Approval', request.id],
    ['Jenis pengajuan', approvalEntityLabel(request.entity_type)],
    ['ID data terkait', request.entity_id],
    ['Diajukan oleh', request.requested_by_name || request.metadata?.requested_by_name || 'Sistem'],
    ['Disetujui oleh', request.approved_by_name || request.metadata?.approved_by_name || '—'],
    ['Tanggal pengajuan', formatApprovalDate(request.created_at, true)],
    ['Tanggal persetujuan', formatApprovalDate(request.approved_at || String(request.metadata?.approved_at || ''))],
  ] as const;
  return <AppCard padding={12} radius={8} style={styles.card}>
    <View style={[styles.heading, { borderBottomColor: tokens.borderSoft }]}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={15} tintColor={palette.primary} /></View><View><Text style={[styles.title, { color: tokens.foreground }]}>Informasi Approval</Text><Text style={[styles.subtitle, { color: tokens.textSoft }]}>Detail pengajuan dan penanggung jawab</Text></View></View>
    {rows.map(([label, value], index) => <View key={label} style={[styles.row, index < rows.length - 1 && { borderBottomColor: tokens.borderSoft, borderBottomWidth: StyleSheet.hairlineWidth }]}><Text style={[styles.label, { color: tokens.textSoft }]}>{label}</Text><Text selectable style={[styles.value, { color: tokens.foreground }]}>{formatApprovalValue(value)}</Text></View>)}
  </AppCard>;
}

const styles = StyleSheet.create({ card: { gap: 0 }, heading: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 8, marginBottom: 2 }, icon: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, title: { fontSize: 10, fontWeight: '900' }, subtitle: { fontSize: 8, marginTop: 2 }, row: { gap: 3, paddingVertical: 7 }, label: { fontSize: 8, fontWeight: '700' }, value: { fontSize: 9, fontWeight: '600', lineHeight: 14 } });
