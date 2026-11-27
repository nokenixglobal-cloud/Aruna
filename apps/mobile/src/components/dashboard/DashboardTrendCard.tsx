//===========================================================
//apps\mobile\src\components\dashboard\DashboardTrendCard.tsx
//===========================================================
import { StyleSheet, Text, View } from 'react-native';
import type { DashboardTrendPoint } from '@/lib/api';
import { AppCard } from '@/components/ui/cards/AppCard';
import { formatDashboardCurrency } from '@/components/ui/cards/metric-formatters';
import { useTheme } from '@/theme';

export function DashboardTrendCard({ title, subtitle, points, currency = true }: { title: string; subtitle: string; points: DashboardTrendPoint[]; currency?: boolean }) {
  const { palette, tokens } = useTheme();
  const max = Math.max(1, ...points.map((point) => Math.abs(point.value)));
  return (
    <AppCard padding={15} radius={5}>
      <Text style={[styles.title, { color: palette.primary }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: tokens.textSoft }]}>{subtitle}</Text>
      {points.length ? <>
        <View style={styles.chart}>
          {points.slice(-7).map((point, index) => (
            <View key={`${point.date}-${index}`} style={styles.barColumn}>
              <Text numberOfLines={1} style={[styles.barValue, { color: tokens.textSoft }]}>{point.value ? (currency ? compactCurrency(point.value) : String(point.value)) : '—'}</Text>
              <View style={[styles.barTrack, { backgroundColor: tokens.surfaceSoft }]}>
                <View style={[styles.bar, { height: `${Math.max(5, Math.round((Math.abs(point.value) / max) * 100))}%`, backgroundColor: palette.primary }]} />
              </View>
              <Text numberOfLines={1} style={[styles.barLabel, { color: tokens.textSoft }]}>{point.label || point.date}</Text>
            </View>
          ))}
        </View>
        <Text style={[styles.total, { color: tokens.foreground }]}>{currency ? formatDashboardCurrency(points.reduce((sum, point) => sum + point.value, 0)) : points.reduce((sum, point) => sum + point.value, 0)}</Text>
      </> : <Text style={[styles.empty, { color: tokens.textSoft }]}>Belum ada data untuk periode ini.</Text>}
    </AppCard>
  );
}

function compactCurrency(value: number) {
  const absolute = Math.abs(value);
  if (absolute >= 1_000_000_000) return `Rp ${(value / 1_000_000_000).toFixed(1)} M`;
  if (absolute >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(1)} jt`;
  if (absolute >= 1_000) return `Rp ${(value / 1_000).toFixed(0)} rb`;
  return `Rp ${value}`;
}

const styles = StyleSheet.create({
  title: { fontSize: 12, fontWeight: '800' },
  subtitle: { fontSize: 8, lineHeight: 12, marginTop: 2 },
  chart: { height: 140, flexDirection: 'row', alignItems: 'stretch', gap: 8, marginTop: 18 },
  barColumn: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'flex-end' },
  barValue: { height: 15, width: '100%', textAlign: 'center', fontSize: 8, fontWeight: '600' },
  barTrack: { height: 98, width: '70%', borderRadius: 5, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', minHeight: 4, borderRadius: 5 },
  barLabel: { marginTop: 6, fontSize: 8, textAlign: 'center' },
  total: { marginTop: 12, fontSize: 13, fontWeight: '800' },
  empty: { paddingVertical: 27, fontSize: 11, textAlign: 'center' },
});
