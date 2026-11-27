import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppActionMenuButton, type AppActionMenuItem } from '@/components/ui/buttons/AppActionMenuButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { AssetRecord } from '../types/assets.types';
import { assetDate, assetMoney, assetName, assetStatusLabel } from '../utils/assets.utils';

export function AssetRecordCard({ row, kind, onDetail, onEdit, onDelete }: { row: AssetRecord; kind: 'asset' | 'movement' | 'disposal' | 'pic'; onDetail?: () => void; onEdit?: () => void; onDelete?: () => void }) {
  const { palette, tokens } = useTheme();
  const name = kind === 'asset' ? assetName(row) : String(row.asset?.nama_aset || row.asset_name || row.nama_aset || row.asset_id || 'Aset');
  const meta = kind === 'asset'
    ? [row.kategori?.name || row.category?.name, row.location?.name || row.lokasi, row.kondisi?.name || row.condition?.name].filter(Boolean).join(' · ')
    : kind === 'movement'
      ? `${row.location?.name || row.ke_lokasi?.name || row.location_id || 'Lokasi diperbarui'} · ${assetDate(row.tanggal_mulai || row.created_at)}`
      : kind === 'disposal'
        ? `${assetStatusLabel(row.status)} · ${assetDate(row.tanggal_pengajuan)}`
        : `${row.manpower?.nama || row.manpower?.name || row.pic?.nama || 'PIC aktif'} · ${assetDate(row.tanggal_mulai || row.tanggal_penyerahan)}`;
  const value = kind === 'asset' ? assetMoney(row.nilai_perolehan) : kind === 'disposal' ? assetMoney(row.nilai_sisa) : '';
  const symbol = kind === 'movement' ? 'arrow.left.arrow.right' : kind === 'disposal' ? 'xmark.bin' : kind === 'pic' ? 'person.crop.circle' : 'shippingbox';
  const actions: AppActionMenuItem[] = [
    ...(onDetail ? [{ key: 'detail', label: 'Detail aset', description: 'Lihat data lengkap dan penempatan.', icon: { ios: 'doc.text.magnifyingglass', android: 'description', web: 'description' } as AppActionMenuItem['icon'], onPress: onDetail }] : []),
    ...(onEdit ? [{ key: 'edit', label: 'Ubah aset', description: 'Perbarui informasi aset.', icon: { ios: 'pencil', android: 'edit', web: 'edit' } as AppActionMenuItem['icon'], onPress: onEdit }] : []),
    ...(onDelete ? [{ key: 'delete', label: 'Hapus aset', description: 'Hapus aset dari daftar perusahaan.', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' } as AppActionMenuItem['icon'], danger: true, onPress: onDelete }] : []),
  ];

  return <AppCard padding={10} radius={8} style={styles.card}>
    <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: symbol as any, android: kind === 'movement' ? 'swap_horiz' : kind === 'disposal' ? 'delete_outline' : kind === 'pic' ? 'person' : 'inventory_2', web: kind === 'movement' ? 'swap_horiz' : kind === 'disposal' ? 'delete_outline' : kind === 'pic' ? 'person' : 'inventory_2' }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.copy}><Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{name}</Text><Text numberOfLines={2} style={[styles.meta, { color: tokens.textSoft }]}>{meta || 'Informasi aset'}</Text></View>
    {!!value && <Text style={[styles.value, { color: palette.primary }]}>{value}</Text>}
    {!!actions.length && <AppActionMenuButton title={name} subtitle="Kelola data aset" accessibilityLabel={`Aksi ${name}`} items={actions} />}
  </AppCard>;
}

const styles = StyleSheet.create({ card: { flexDirection: 'row', alignItems: 'center', gap: 9 }, icon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, copy: { flex: 1, minWidth: 0, gap: 3 }, name: { fontSize: 10, fontWeight: '800' }, meta: { fontSize: 8, lineHeight: 12 }, value: { fontSize: 8, fontWeight: '800' } });
