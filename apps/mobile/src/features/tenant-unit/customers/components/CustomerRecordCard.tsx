//================================================================================
//apps\mobile\src\features\tenant-unit\customers\components\CustomerRecordCard.tsx
//================================================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { useTheme } from '@/theme';
import type { Customer } from '../types/customer.types';

type Props = { customer: Customer; unitName?: string | null; onOpen: () => void; onEdit: () => void; onToggle: () => void; onDelete: () => void };

export function CustomerRecordCard({ customer, unitName, onOpen, onEdit, onToggle, onDelete }: Props) {
  const { palette, tokens } = useTheme();
  const active = customer.is_active !== false;
  const initial = customer.name.trim().slice(0, 1).toLocaleUpperCase('id-ID') || 'C';
  return <AppCard padding={0} radius={7} style={styles.card}>
    <View style={styles.topRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Lihat detail ${customer.name}`} onPress={onOpen} style={({ pressed }) => [styles.main, { opacity: pressed ? 0.78 : 1 }]}>
        <View style={[styles.avatar, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.avatarText, { color: palette.primary }]}>{initial}</Text></View>
        <View style={styles.copy}>
          <View style={styles.nameRow}><Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{customer.name}</Text><View style={[styles.status, { backgroundColor: active ? tokens.successSoft : tokens.surfaceSoft }]}><Text style={[styles.statusText, { color: active ? palette.success : tokens.textSoft }]}>{active ? 'Aktif' : 'Nonaktif'}</Text></View></View>
          <Text numberOfLines={1} style={[styles.contact, { color: tokens.textSoft }]}>{[customer.phone, customer.email].filter(Boolean).join(' · ') || 'Kontak belum diisi'}</Text>
          <View style={styles.metaRow}>
            {!!customer.customer_type?.name && <Text numberOfLines={1} style={[styles.meta, { color: palette.primary }]}>{customer.customer_type.name}</Text>}
            {!!unitName && <Text numberOfLines={1} style={[styles.meta, { color: tokens.textMuted }]}>{unitName}</Text>}
            {!!customer.code && <Text numberOfLines={1} style={[styles.meta, { color: tokens.textMuted }]}>{customer.code}</Text>}
          </View>
        </View>
      </Pressable>
      <View style={styles.menu}><AppActionMenuButton title="Aksi customer" subtitle={customer.name} accessibilityLabel={`Aksi untuk ${customer.name}`} items={[
        { key: 'toggle', label: active ? 'Nonaktifkan customer' : 'Aktifkan customer', description: active ? 'Sembunyikan dari pilihan customer aktif.' : 'Gunakan kembali pada transaksi.', icon: { ios: active ? 'pause.circle' : 'checkmark.circle', android: active ? 'pause_circle' : 'check_circle', web: active ? 'pause_circle' : 'check_circle' }, onPress: onToggle },
        { key: 'edit', label: 'Ubah customer', description: 'Perbarui informasi dan kontak.', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: onEdit },
        { key: 'delete', label: 'Hapus customer', description: 'Hapus data customer ini.', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, danger: true, onPress: onDelete },
      ]} floating /></View>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={`Lihat detail ${customer.name}`} onPress={onOpen} style={({ pressed }) => [styles.footer, { borderTopColor: tokens.borderSoft, opacity: pressed ? 0.78 : 1 }]}>
      <Text numberOfLines={1} style={[styles.credit, { color: tokens.textSoft }]}>{Number(customer.credit_limit) > 0 ? `Limit ${formatCurrency(Number(customer.credit_limit))}` : customer.is_default ? 'Customer default' : 'Profil customer'}</Text>
    </Pressable>
  </AppCard>;
}

function formatCurrency(value: number) { return `Rp ${new Intl.NumberFormat('id-ID').format(value)}`; }

const styles = StyleSheet.create({
  card: { gap: 6 }, topRow: { minHeight: 48, position: 'relative' }, main: { minWidth: 0, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 10, paddingRight: 42, paddingTop: 8, paddingBottom: 4 }, menu: { position: 'absolute', top: 0, right: 0 }, avatar: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, avatarText: { fontSize: 14, fontWeight: '900' }, copy: { flex: 1, minWidth: 0, gap: 3 }, nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, name: { flex: 1, minWidth: 0, fontSize: 11, fontWeight: '800' }, status: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 }, statusText: { fontSize: 8, fontWeight: '800' }, contact: { fontSize: 9 }, metaRow: { flexDirection: 'row', gap: 7 }, meta: { maxWidth: '48%', fontSize: 8, fontWeight: '700' }, footer: { minHeight: 21, justifyContent: 'center', borderTopWidth: StyleSheet.hairlineWidth, marginHorizontal: 10, paddingTop: 4, paddingBottom: 8 }, credit: { fontSize: 8 },
});
