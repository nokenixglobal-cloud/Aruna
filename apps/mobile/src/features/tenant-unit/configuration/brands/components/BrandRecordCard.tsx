//========================================================================================
//apps\mobile\src\features\tenant-unit\configuration\brands\components\BrandRecordCard.tsx
//========================================================================================
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { BrandRecord } from '../types/brand.types';

export function BrandRecordCard({ record, busy, onEdit, onDelete }: { record: BrandRecord; busy?: boolean; onEdit: () => void; onDelete: () => void }) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={10} radius={8} style={[styles.card, { opacity: busy ? 0.55 : 1 }]}>
    <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'tag', android: 'sell', web: 'sell' }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.copy}>
      <Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{record.name}</Text>
      <View style={styles.metaRow}>
        {!!record.kode && <Text numberOfLines={1} style={[styles.code, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>{record.kode}</Text>}
        <Text style={[styles.meta, { color: tokens.textSoft }]}>{record.masterBrandId ? 'Default Master' : 'Merek khusus'}</Text>
      </View>
      {!!record.description && <Text numberOfLines={2} style={[styles.description, { color: tokens.textSoft }]}>{record.description}</Text>}
    </View>
    <Text style={[styles.status, { color: record.isActive ? palette.success : palette.warning }]}>{record.isActive ? 'Aktif' : 'Nonaktif'}</Text>
    <AppActionMenuButton title="Aksi merek" subtitle={record.name} items={[
      { key: 'edit', label: 'Ubah merek', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: onEdit },
      { key: 'delete', label: 'Hapus merek', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, onPress: onDelete, danger: true },
    ]} />
  </AppCard>;
}

const styles = StyleSheet.create({ card: { minHeight: 61, flexDirection: 'row', alignItems: 'center', gap: 8 }, icon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 3 }, name: { fontSize: 11, fontWeight: '800' }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 }, code: { maxWidth: 104, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2, fontSize: 8, fontWeight: '800' }, meta: { fontSize: 8 }, description: { fontSize: 8, lineHeight: 12 }, status: { fontSize: 8, fontWeight: '800' } });
