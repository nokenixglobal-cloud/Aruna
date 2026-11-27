import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import type { ApprovalStatus } from '../types/approval.types';
import { approvalStatusLabel } from '../utils/approval.utils';

export function ApprovalStatusBadge({ status }: { status: ApprovalStatus | string }) {
  const { palette, tokens } = useTheme();
  const key = String(status).toUpperCase();
  const color = key === 'APPROVED' ? palette.success : key === 'REJECTED' ? palette.danger : key === 'PENDING' ? palette.warning : tokens.textSoft;
  return <View style={[styles.badge, { borderColor: `${color}45`, backgroundColor: `${color}14` }]}><View style={[styles.dot, { backgroundColor: color }]} /><Text style={[styles.label, { color }]}>{approvalStatusLabel(key)}</Text></View>;
}

const styles = StyleSheet.create({ badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: StyleSheet.hairlineWidth, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 4 }, dot: { width: 5, height: 5, borderRadius: 3 }, label: { fontSize: 9, fontWeight: '800' } });
