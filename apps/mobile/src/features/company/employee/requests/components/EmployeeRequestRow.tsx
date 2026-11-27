//====================================================================================
//apps\mobile\src\features\company\employee\requests\components\EmployeeRequestRow.tsx
//====================================================================================
import { StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { EmployeeRequest } from '../types/employee-request.types';
import { formatRequestDate, getRequestTypeLabel, normalizeRequestStatus } from '../utils/employee-request.utils';

export function EmployeeRequestRow({ item }: { item: EmployeeRequest }) {
  const { palette, tokens } = useTheme();
  const status = normalizeRequestStatus(item.approval_status);
  const color = status === 'APPROVED' ? palette.success : status === 'REJECTED' ? palette.danger : palette.warning;
  const label = status === 'APPROVED' ? 'Disetujui' : status === 'REJECTED' ? 'Ditolak' : 'Menunggu';
  return <AppCard padding={12} radius={8} style={styles.card}>
    <View style={styles.copy}>
      <View style={styles.titleRow}><Text style={[styles.title, { color: tokens.foreground }]}>{getRequestTypeLabel(item.request_type)}</Text><View style={[styles.badge, { backgroundColor: `${color}18` }]}><Text style={[styles.badgeText, { color }]}>{label}</Text></View></View>
      <Text style={[styles.date, { color: tokens.textSoft }]}>{formatRequestDate(item.request_date)}</Text>
      {!!item.reason && <Text numberOfLines={2} style={[styles.reason, { color: tokens.textSoft }]}>{item.reason}</Text>}
    </View>
  </AppCard>;
}

const styles = StyleSheet.create({ card: { flexDirection: 'row', alignItems: 'center', gap: 9 }, copy: { flex: 1, minWidth: 0, gap: 4 }, titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, title: { flex: 1, fontSize: 10, fontWeight: '800' }, date: { fontSize: 8 }, reason: { fontSize: 9, lineHeight: 13 }, badge: { borderRadius: 99, paddingHorizontal: 7, paddingVertical: 3 }, badgeText: { fontSize: 8, fontWeight: '800' } });
