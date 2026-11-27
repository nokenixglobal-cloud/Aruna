//=================================================================
//apps\mobile\src\components\dashboard\DashboardOrderStatusCard.tsx
//=================================================================
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { DashboardSummary } from '@/lib/api';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import { formatDashboardNumber } from '@/components/ui/cards/metric-formatters';

export function DashboardOrderStatusCard({ summary }: { summary: DashboardSummary['marketplace'] }) {
  const { palette, tokens } = useTheme();
  const statuses: Array<{ id: string; label: string; value: number; color: string }> = [
    { id: 'paid', label: 'Dibayar', value: summary.paidOrderCount, color: '#22B99A' },
    { id: 'pending', label: 'Menunggu pembayaran', value: summary.pendingPaymentCount, color: '#E5A83B' },
    { id: 'cancelled', label: 'Dibatalkan / ditolak', value: summary.cancelledOrderCount, color: '#E47779' },
    { id: 'other', label: 'Status lainnya', value: summary.otherOrderCount, color: '#7887E8' },
  ];
  const classifiedCount = statuses.reduce((total, status) => total + status.value, 0);
  const unclassifiedCount = Math.max(0, summary.orderCount - classifiedCount);
  if (unclassifiedCount > 0) statuses.push({ id: 'unclassified', label: 'Belum terklasifikasi', value: unclassifiedCount, color: '#8B96A8' });
  const scale = Math.max(summary.orderCount, statuses.reduce((total, status) => total + status.value, 0));
  const size = 216;
  const center = size / 2;
  const radius = 84;
  let currentAngle = -90;
  const arcs = statuses.flatMap<{ id: string; color: string; full: boolean; path: string }>((status) => {
    if (status.value <= 0 || scale <= 0) return [];
    const sweep = (status.value / scale) * 360;
    const gap = Math.min(1.5, sweep * 0.14);
    const start = currentAngle + gap / 2;
    const end = currentAngle + sweep - gap / 2;
    currentAngle += sweep;
    if (sweep >= 359.5) return [{ id: status.id, color: status.color, full: true, path: '' }];
    return [{ id: status.id, color: status.color, full: false, path: describeArc(center, center, radius, start, end) }];
  });

  return (
    <AppCard padding={14} radius={5}>
      <Text style={[styles.title, { color: tokens.foreground }]}>Distribusi Status Pesanan</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82} style={[styles.subtitle, { color: tokens.textSoft }]}>Ringkasan pesanan marketplace berdasarkan status</Text>

      <View style={[styles.donut, { width: size, height: size }]} accessibilityLabel={`Total ${formatDashboardNumber(summary.orderCount)} pesanan`}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle cx={center} cy={center} r={radius} fill="none" stroke={tokens.surfaceSoft} strokeWidth={21} />
          {arcs.map((arc) => arc.full
            ? <Circle key={arc.id} cx={center} cy={center} r={radius} fill="none" stroke={arc.color} strokeWidth={21} />
            : <Path key={arc.id} d={arc.path} fill="none" stroke={arc.color} strokeWidth={21} strokeLinecap="round" />)}
        </Svg>
        <View style={[styles.donutCenter, { width: 138, height: 138, borderRadius: 69, backgroundColor: tokens.card, borderColor: tokens.border }]}>
          <Text style={[styles.centerLabel, { color: tokens.textSoft }]}>TOTAL PESANAN</Text>
          <Text style={[styles.centerValue, { color: tokens.foreground }]}>{formatDashboardNumber(summary.orderCount)}</Text>
          <Text style={[styles.centerCaption, { color: palette.primary }]}>Marketplace</Text>
        </View>
      </View>

      <View style={[styles.legend, { borderTopColor: tokens.border }]}>
        {statuses.map((status) => {
          const percentage = scale > 0 ? Math.round((status.value / scale) * 100) : 0;
          return (
            <View key={status.id} style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: status.color }]} />
              <Text numberOfLines={1} style={[styles.legendLabel, { color: tokens.textSoft }]}>{status.label}</Text>
              <Text style={[styles.legendValue, { color: tokens.foreground }]}>{formatDashboardNumber(status.value)}</Text>
              <View style={[styles.percentBadge, { backgroundColor: tokens.surfaceSoft }]}>
                <Text style={[styles.legendPercent, { color: tokens.textSoft }]}>{percentage}%</Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={[styles.summaryRow, { borderTopColor: tokens.border }]}>
        <View style={[styles.summaryMetric, styles.todayMetric]}>
          <Text style={[styles.summaryLabel, { color: tokens.textSoft }]}>Hari ini</Text>
          <Text style={[styles.summaryValue, { color: tokens.foreground }]}>{formatDashboardNumber(summary.todayOrderCount)}</Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: tokens.border }]} />
        <View style={[styles.summaryMetric, styles.paymentMetric]}>
          <Text style={[styles.summaryLabel, { color: tokens.textSoft }]}>Total pembayaran</Text>
          <View style={styles.currencyValue} accessibilityLabel={`Rp ${formatDashboardNumber(summary.paidOrderTotal)}`}>
            <Text style={[styles.currencyPrefix, { color: tokens.foreground }]}>Rp.</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.summaryValue, styles.currencyAmount, { color: tokens.foreground }]}>{formatDashboardNumber(summary.paidOrderTotal)}</Text>
          </View>
        </View>
      </View>
    </AppCard>
  );
}

function describeArc(cx: number, cy: number, radius: number, startAngle: number, endAngle: number) {
  const start = pointOnCircle(cx, cy, radius, startAngle);
  const end = pointOnCircle(cx, cy, radius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

function pointOnCircle(cx: number, cy: number, radius: number, angle: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

const styles = StyleSheet.create({
  title: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  subtitle: { fontSize: 11, lineHeight: 15, marginTop: 3 },
  donut: { alignSelf: 'center', position: 'relative', alignItems: 'center', justifyContent: 'center', marginTop: 15, marginBottom: 13 },
  donutCenter: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, gap: 2 },
  centerLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  centerValue: { fontSize: 34, lineHeight: 39, fontWeight: '900', letterSpacing: -1 },
  centerCaption: { fontSize: 10, fontWeight: '700' },
  legend: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 7 },
  legendRow: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, minWidth: 0, fontSize: 11, fontWeight: '600' },
  legendValue: { minWidth: 34, fontSize: 13, fontWeight: '800', textAlign: 'right' },
  percentBadge: { minWidth: 38, borderRadius: 9, paddingHorizontal: 5, paddingVertical: 4, alignItems: 'center' },
  legendPercent: { fontSize: 10, fontWeight: '700', textAlign: 'center' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, marginTop: 8, paddingTop: 12 },
  summaryMetric: { minWidth: 0, gap: 4 },
  todayMetric: { flex: 0.72 },
  paymentMetric: { flex: 1.28 },
  summaryLabel: { fontSize: 10 },
  summaryValue: { fontSize: 13, fontWeight: '800' },
  currencyValue: { minWidth: 0, flexDirection: 'row', alignItems: 'flex-start', gap: 3 },
  currencyPrefix: { marginTop: 1, fontSize: 9, lineHeight: 12, fontWeight: '600' },
  currencyAmount: { flex: 1 },
  summaryDivider: { width: StyleSheet.hairlineWidth, height: 34, marginHorizontal: 10 },
});
