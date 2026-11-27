import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { ProductUnitRecord } from '../types/product-unit.types';

export function ProductUnitRecordCard({ record, busy, onEdit, onToggle, onDelete }: { record: ProductUnitRecord; busy?: boolean; onEdit: () => void; onToggle: () => void; onDelete: () => void }) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={10} radius={9} style={[styles.card, { opacity: busy ? 0.55 : 1 }]}>
    <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'ruler', android: 'straighten', web: 'straighten' }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.copy}>
      <Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{record.name || 'Tanpa nama'}</Text>
      <View style={styles.metaRow}>{!!record.symbol && <Text style={[styles.symbol, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>{record.symbol}</Text>}<Text style={[styles.meta, { color: tokens.textSoft }]}>{record.masterProductUnitId ? 'Default System' : 'Satuan khusus'}</Text></View>
      {!!record.description && <Text numberOfLines={2} style={[styles.description, { color: tokens.textSoft }]}>{record.description}</Text>}
    </View>
    <Text style={[styles.status, { color: record.isActive ? palette.success : palette.warning }]}>{record.isActive ? 'Aktif' : 'Nonaktif'}</Text>
    <AppActionMenuButton title="Aksi satuan produk" subtitle={record.name} items={[
      { key: 'edit', label: 'Ubah satuan', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: onEdit },
      { key: 'toggle', label: record.isActive ? 'Nonaktifkan' : 'Aktifkan', icon: { ios: 'power', android: 'power_settings_new', web: 'power_settings_new' }, onPress: onToggle },
      { key: 'delete', label: 'Hapus satuan', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, onPress: onDelete, danger: true },
    ]} />
  </AppCard>;
}

const styles = StyleSheet.create({ card: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 8 }, icon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 3 }, name: { fontSize: 11, fontWeight: '900' }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 }, symbol: { borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2, fontSize: 7, fontWeight: '900' }, meta: { fontSize: 8 }, description: { fontSize: 8, lineHeight: 12 }, status: { fontSize: 8, fontWeight: '800' } });
