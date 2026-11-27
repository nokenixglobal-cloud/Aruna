//=========================================================
//apps\mobile\src\components\ui\cards\SummaryMetricCard.tsx
//=========================================================
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from './AppCard';
import { formatCompactDashboardNumber, formatDashboardNumber } from './metric-formatters';
import { useTheme } from '@/theme';

const METRIC_ICONS = {
  'clock': { ios: 'clock', android: 'schedule', web: 'schedule' },
  'calendar': { ios: 'calendar', android: 'event', web: 'event' },
  'sun.max': { ios: 'sun.max', android: 'wb_sunny', web: 'wb_sunny' },
  'doc.text': { ios: 'doc.text', android: 'description', web: 'description' },
  'tray.and.arrow.down': { ios: 'tray.and.arrow.down', android: 'move_to_inbox', web: 'move_to_inbox' },
  'arrow.left.arrow.right': { ios: 'arrow.left.arrow.right', android: 'compare_arrows', web: 'compare_arrows' },
  'hammer': { ios: 'hammer', android: 'build', web: 'build' },
  'checkmark.circle': { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
  'xmark.circle': { ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' },
  'handshake': { ios: 'person.2', android: 'handshake', web: 'handshake' },
  'layers': { ios: 'square.3.layers.3d', android: 'layers', web: 'layers' },
  'network': { ios: 'point.3.connected.trianglepath.dotted', android: 'account_tree', web: 'account_tree' },
  'wallet': { ios: 'wallet.bifold', android: 'account_balance_wallet', web: 'account_balance_wallet' },
  'trending.up': { ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' },
  'trending.down': { ios: 'chart.line.downtrend.xyaxis', android: 'trending_down', web: 'trending_down' },
  'creditcard': { ios: 'creditcard', android: 'credit_card', web: 'credit_card' },
  'users': { ios: 'person.2', android: 'groups', web: 'groups' },
  'briefcase': { ios: 'briefcase', android: 'business_center', web: 'business_center' },
  'calendar.check': { ios: 'calendar.badge.checkmark', android: 'event_available', web: 'event_available' },
  'shield': { ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' },
  'paintbrush': { ios: 'paintbrush.pointed', android: 'palette', web: 'palette' },
  'grid': { ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' },
  'shippingbox': { ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' },
  'exclamationmark.triangle': { ios: 'exclamationmark.triangle', android: 'warning_amber', web: 'warning_amber' },
} as const;

export type SummaryMetricIcon = keyof typeof METRIC_ICONS;

export type SummaryMetricCardProps = {
  label: string;
  value: string | number;
  icon: SummaryMetricIcon;
  accentColor?: string;
  currency?: boolean;
  compactCurrency?: boolean;
  currencySign?: '+' | '-';
  hint?: string;
};

/** Compact metric card shared by mobile dashboard summaries. */
export function SummaryMetricCard({ label, value, icon, accentColor, currency = false, compactCurrency = false, currencySign, hint }: SummaryMetricCardProps) {
  const { palette, tokens } = useTheme();
  const accent = accentColor ?? palette.primary;
  const metricIcon = METRIC_ICONS[icon as keyof typeof METRIC_ICONS] ?? METRIC_ICONS['doc.text'];
  const displayValue = typeof value === 'number' ? formatDashboardNumber(value) : value;
  const currencyValue = compactCurrency ? formatCompactDashboardNumber(value) : formatDashboardNumber(value);
  return (
    <AppCard padding={8} radius={7} style={styles.card}>
      <View style={styles.heading}>
        <View style={[styles.icon, { backgroundColor: `${accent}18`, borderColor: `${accent}28` }]}>
          <SymbolView name={metricIcon} size={15} tintColor={accent} />
        </View>
        <View style={styles.labelGroup}>
          <Text numberOfLines={1} style={[styles.label, { color: tokens.foreground }]}>{label}</Text>
          {!!hint && <Text numberOfLines={1} style={[styles.hint, { color: tokens.textSoft }]}>{hint}</Text>}
        </View>
      </View>
      {currency ? <View style={styles.currencyRow} accessibilityLabel={`${currencySign ? `${currencySign} ` : ''}Rp ${currencyValue}`}>
        {!!currencySign && <Text style={[styles.currencyPrefix, { color: accent }]}>{currencySign}</Text>}
        <Text style={[styles.currencyPrefix, { color: tokens.foreground }]}>Rp</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.value, styles.currencyValue, { color: tokens.foreground }]}>{currencyValue}</Text>
      </View> : <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.value, { color: tokens.foreground }]}>{displayValue}</Text>}
      <View pointerEvents="none" style={styles.bottomAccent}>
        <View style={[styles.accentBar, { backgroundColor: `${accent}30`, width: 24 }]} />
        <View style={[styles.accentBar, { backgroundColor: `${accent}55`, width: 11 }]} />
        <View style={[styles.accentBar, { backgroundColor: accent, width: 4 }]} />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { width: '48%', flexGrow: 1, minHeight: 82, justifyContent: 'center', gap: 0, position: 'relative' },
  heading: { flexDirection: 'row', alignItems: 'center', minWidth: 0, gap: 6 },
  icon: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 7, borderWidth: StyleSheet.hairlineWidth },
  labelGroup: { flex: 1, minWidth: 0, gap: 1 },
  value: { fontSize: 15, lineHeight: 19, fontWeight: '800', marginTop: 6, textAlign: 'center' },
  currencyRow: { width: '100%', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', minWidth: 0, marginTop: 6, gap: 3 },
  currencyPrefix: { fontSize: 9, lineHeight: 12, fontWeight: '700', marginTop: 1 },
  currencyValue: { flexShrink: 1, minWidth: 0, marginTop: 0, textAlign: 'center' },
  label: { fontSize: 9, lineHeight: 12, fontWeight: '700' },
  hint: { fontSize: 7, lineHeight: 9, fontWeight: '500' },
  bottomAccent: { position: 'absolute', right: 8, bottom: 6, flexDirection: 'row', alignItems: 'center', gap: 3 },
  accentBar: { height: 2, borderRadius: 1 },
});
