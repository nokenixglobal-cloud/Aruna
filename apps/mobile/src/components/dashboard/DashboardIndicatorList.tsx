//===============================================================
//apps\mobile\src\components\dashboard\DashboardIndicatorList.tsx
//===============================================================
import { StyleSheet, Text, View } from 'react-native';
import type { DashboardStat } from '@/lib/api';
import { useTheme } from '@/theme';

export function DashboardIndicatorList({ items }: { items: DashboardStat[] }) {
  const { palette, tokens } = useTheme();
  return (
    <View style={styles.list}>
      {items.map((item, index) => {
        const numeric = typeof item.value === 'number' || (typeof item.value === 'string' && item.value.trim() !== '' && Number.isFinite(Number(item.value)));
        const formatted = numeric ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(item.value) || 0) : String(item.value ?? '—');
        return (
          <View key={item.id} style={[styles.row, index > 0 && { borderTopColor: tokens.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
            <View style={[styles.index, { backgroundColor: tokens.primarySoft }]}>
              <Text style={[styles.indexText, { color: palette.primary }]}>{String(index + 1).padStart(2, '0')}</Text>
            </View>
            <Text numberOfLines={1} style={[styles.label, { color: tokens.textSoft }]}>{item.label}</Text>
            <View style={styles.valueWrap}>
              {item.currency && <Text style={[styles.currency, { color: tokens.foreground }]}>Rp</Text>}
              <Text numberOfLines={1} style={[styles.value, { color: tokens.foreground }]}>{formatted}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { width: '100%' },
  row: { minHeight: 45, flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 6 },
  index: { width: 25, height: 25, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  indexText: { fontSize: 8, fontWeight: '800', letterSpacing: 0.2 },
  label: { flex: 1, minWidth: 0, fontSize: 10, fontWeight: '600' },
  valueWrap: { maxWidth: '52%', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-end', gap: 3 },
  currency: { marginTop: 2, fontSize: 8, lineHeight: 11, fontWeight: '600' },
  value: { fontSize: 11, lineHeight: 15, fontWeight: '800', textAlign: 'right' },
});
