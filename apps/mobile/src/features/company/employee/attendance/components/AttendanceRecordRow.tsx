//=======================================================================================
//apps\mobile\src\features\company\employee\attendance\components\AttendanceRecordRow.tsx
//=======================================================================================
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { EmployeeAttendanceRecord } from '../types/attendance.types';
import { formatAttendanceDate, formatAttendanceTime } from '../utils/attendance.utils';

export function AttendanceRecordRow({ record }: { record: EmployeeAttendanceRecord }) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={12} radius={8} style={styles.card}>
    <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'calendar', android: 'event', web: 'event' }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.copy}>
      <Text style={[styles.title, { color: tokens.foreground }]}>{formatAttendanceDate(record.tanggal)}</Text>
      <Text style={[styles.detail, { color: tokens.textSoft }]}>Masuk {formatAttendanceTime(record.jam_masuk)} · Pulang {formatAttendanceTime(record.jam_pulang)}</Text>
    </View>
    <Text style={[styles.status, { color: record.jam_pulang ? palette.success : palette.warning }]}>{record.jam_pulang ? 'Selesai' : 'Berjalan'}</Text>
  </AppCard>;
}

const styles = StyleSheet.create({ card: { flexDirection: 'row', alignItems: 'center', gap: 9 }, icon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, copy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 10, fontWeight: '800' }, detail: { fontSize: 8 }, status: { fontSize: 8, fontWeight: '800' } });
