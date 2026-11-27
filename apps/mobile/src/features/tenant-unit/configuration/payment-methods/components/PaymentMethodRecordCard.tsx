import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { PaymentMethodRecord } from '../types/payment-method.types';

export function PaymentMethodRecordCard({ record, typeLabel, busy, onDetail, onEdit, onToggle, onDelete }: { record: PaymentMethodRecord; typeLabel: string; busy?: boolean; onDetail: () => void; onEdit: () => void; onToggle: () => void; onDelete: () => void }) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={10} radius={9} style={[styles.card, { opacity: busy ? 0.55 : 1 }]}>
    <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'creditcard', android: 'credit_card', web: 'credit_card' }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.copy}>
      <Text numberOfLines={1} style={[styles.name, { color: record.isActive ? tokens.foreground : tokens.textSoft, textDecorationLine: record.isActive ? 'none' : 'line-through' }]}>{record.name || 'Tanpa nama'}</Text>
      <View style={styles.metaRow}><Text numberOfLines={1} style={[styles.type, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>{typeLabel || record.type}</Text><Text style={[styles.status, { color: record.isActive ? palette.success : tokens.textSoft }]}>{record.isActive ? 'Aktif' : 'Nonaktif'}</Text></View>
      {!!record.description && <Text numberOfLines={2} style={[styles.description, { color: tokens.textSoft }]}>{record.description}</Text>}
    </View>
    <AppActionMenuButton title="Aksi metode pembayaran" subtitle={record.name} items={[
      { key: 'detail', label: 'Detail metode', icon: { ios: 'eye', android: 'visibility', web: 'visibility' }, onPress: onDetail },
      { key: 'toggle', label: record.isActive ? 'Nonaktifkan' : 'Aktifkan', icon: { ios: 'power', android: 'power_settings_new', web: 'power_settings_new' }, onPress: onToggle },
      { key: 'edit', label: 'Ubah metode', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: onEdit },
      { key: 'delete', label: 'Hapus metode', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, onPress: onDelete, danger: true },
    ]} />
  </AppCard>;
}

const styles = StyleSheet.create({ card: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 8 }, icon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 3 }, name: { fontSize: 11, fontWeight: '900' }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, type: { maxWidth: 150, overflow: 'hidden', borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2, fontSize: 7, fontWeight: '900' }, status: { fontSize: 8, fontWeight: '800' }, description: { fontSize: 8, lineHeight: 12 } });
