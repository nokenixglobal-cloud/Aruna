import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { FUND_REQUEST_STATUS_LABELS } from '../utils/fund-request.utils';
import type { FundRequestStatus } from '../types/fund-request.types';

export function FundRequestStatusBadge({ status }: { status: FundRequestStatus }) {
  const { palette, tokens } = useTheme();
  const color = status === 'approved' || status === 'paid' ? palette.success : status === 'rejected' ? palette.danger : status === 'pending' ? palette.warning : status === 'cancelled' ? tokens.textMuted : palette.primary;
  return <View style={[styles.badge, { backgroundColor: `${color}18`, borderColor: `${color}35` }]}><View style={[styles.dot, { backgroundColor: color }]} /><Text style={[styles.label, { color }]}>{FUND_REQUEST_STATUS_LABELS[status] ?? status}</Text></View>;
}

const styles = StyleSheet.create({ badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: StyleSheet.hairlineWidth, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 4 }, dot: { width: 5, height: 5, borderRadius: 3 }, label: { fontSize: 8, fontWeight: '800' } });
