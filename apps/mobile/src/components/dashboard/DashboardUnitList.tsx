//==========================================================
//apps\mobile\src\components\dashboard\DashboardUnitList.tsx
//==========================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import type { CompanyUnit } from '@/lib/api';
import { useTheme } from '@/theme';

export function DashboardUnitList({ units }: { units: CompanyUnit[] }) {
  const { palette, tokens } = useTheme();
  return (
    <View>
      {units.length ? units.map((unit, index) => {
        const id = String(unit.unit_uuid || unit.id || '');
        const label = String(unit.unit_name || unit.nama_unit || unit.name || 'Unit usaha');
        if (!id) return null;
        return (
          <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/dashboard/${id}` as any)} style={[styles.row, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tokens.border }]}>
            <View style={[styles.marker, { backgroundColor: palette.primary }]}><Text style={styles.markerText}>⌂</Text></View>
            <Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{label}</Text>
            <Text style={[styles.arrow, { color: palette.primary }]}>›</Text>
          </Pressable>
        );
      }) : <Text style={[styles.empty, { color: tokens.textSoft }]}>Belum ada unit usaha yang terhubung.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 51, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 },
  marker: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  markerText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  name: { flex: 1, fontSize: 11, fontWeight: '700' },
  arrow: { fontSize: 23, lineHeight: 25 },
  empty: { paddingVertical: 16, fontSize: 10 },
});
