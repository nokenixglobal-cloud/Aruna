//==============================================================
//apps\mobile\src\components\dashboard\DashboardActivityCard.tsx
//==============================================================
import { StyleSheet, Text, View } from 'react-native';
import type { DashboardActivity } from '@/lib/api';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';

export function DashboardActivityCard({ activities }: { activities: DashboardActivity[] }) {
  const { palette, tokens } = useTheme();
  return (
    <AppCard padding={15} radius={5}>
      <Text style={[styles.title, { color: tokens.foreground }]}>Aktivitas terbaru</Text>
      {activities.length ? activities.slice(0, 8).map((item, index) => (
        <View key={item.id || `${item.title}-${index}`} style={[styles.row, index > 0 && { borderTopColor: tokens.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
          <View style={[styles.marker, { backgroundColor: palette.primary }]} />
          <View style={styles.copy}>
            <Text numberOfLines={1} style={[styles.itemTitle, { color: tokens.foreground }]}>{item.title || 'Aktivitas usaha'}</Text>
            {!!item.description && <Text numberOfLines={2} style={[styles.description, { color: tokens.textSoft }]}>{item.description}</Text>}
          </View>
          {!!item.time && <Text numberOfLines={1} style={[styles.time, { color: tokens.textSoft }]}>{formatActivityTime(item.time)}</Text>}
        </View>
      )) : <Text style={[styles.empty, { color: tokens.textSoft }]}>Belum ada aktivitas terbaru.</Text>}
    </AppCard>
  );
}

function formatActivityTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(date);
}

const styles = StyleSheet.create({
  title: { fontSize: 14, fontWeight: '800', marginBottom: 4 },
  row: { minHeight: 57, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  marker: { width: 8, height: 8, borderRadius: 4 },
  copy: { flex: 1, minWidth: 0 },
  itemTitle: { fontSize: 11, fontWeight: '700' },
  description: { fontSize: 10, lineHeight: 14, marginTop: 2 },
  time: { fontSize: 9, maxWidth: 48, textAlign: 'right' },
  empty: { paddingVertical: 20, fontSize: 11, textAlign: 'center' },
});
