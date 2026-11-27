import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { getIcon } from '@/constants/icons';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { ProductCategoryRecord, ProductTypeRecord } from '../types/product-configuration.types';

export function ProductCategoryCard({ record, types, expanded, busy, onExpand, onAddType, onEdit, onToggle, onDelete, onEditType, onToggleType, onDeleteType }: {
  record: ProductCategoryRecord; types: ProductTypeRecord[]; expanded: boolean; busy?: boolean; onExpand: () => void; onAddType: () => void; onEdit: () => void; onToggle: () => void; onDelete: () => void;
  onEditType: (type: ProductTypeRecord) => void; onToggleType: (type: ProductTypeRecord) => void; onDeleteType: (type: ProductTypeRecord) => void;
}) {
  const { palette, tokens } = useTheme(); const Icon = getIcon(record.icon);
  return <AppCard padding={9} radius={9} style={[styles.card, { opacity: busy ? 0.55 : 1 }]}>
    <View style={styles.head}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onExpand} style={styles.expand}>
        <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><Icon size={16} color={palette.primary} strokeWidth={1.8} /></View>
        <View style={styles.copy}>
          <Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{record.name}</Text>
          <View style={styles.metaRow}>{!!record.code && <Text style={[styles.code, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>{record.code}</Text>}<Text style={[styles.meta, { color: tokens.textSoft }]}>{record.isCustom ? 'Khusus' : 'Master'} · {types.length} jenis</Text></View>
          {!!record.description && <Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{record.description}</Text>}
        </View>
        <Text style={[styles.status, { color: record.isActive ? palette.success : palette.warning }]}>{record.isActive ? 'Aktif' : 'Nonaktif'}</Text>
        <SymbolView name={{ ios: expanded ? 'chevron.up' : 'chevron.down', android: expanded ? 'expand_less' : 'expand_more', web: expanded ? 'expand_less' : 'expand_more' }} size={17} tintColor={tokens.textSoft} />
      </Pressable>
      <AppActionMenuButton title="Aksi kategori" subtitle={record.name} items={[
        { key: 'add-type', label: 'Tambah jenis produk', icon: { ios: 'plus', android: 'add', web: 'add' }, onPress: onAddType },
        { key: 'edit', label: 'Ubah kategori', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: onEdit },
        { key: 'toggle', label: record.isActive ? 'Nonaktifkan' : 'Aktifkan', icon: { ios: 'power', android: 'power_settings_new', web: 'power_settings_new' }, onPress: onToggle },
        { key: 'delete', label: 'Hapus kategori', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, onPress: onDelete, danger: true },
      ] as any} />
    </View>
    {expanded && <View style={[styles.typesPanel, { borderTopColor: tokens.borderSoft }]}>
      <View style={styles.typeHeading}><Text style={[styles.typeTitle, { color: tokens.foreground }]}>Jenis Produk</Text><AppButton title="+ Tambah" size="small" variant="outline" onPress={onAddType} style={styles.addType} textStyle={styles.addTypeText} /></View>
      {types.length ? types.map((type) => <View key={type.id} style={[styles.typeRow, { borderColor: tokens.borderSoft }]}>
        <View style={[styles.typeIcon, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'square.stack.3d.up', android: 'category', web: 'category' }} size={13} tintColor={palette.primary} /></View>
        <View style={styles.copy}><Text numberOfLines={1} style={[styles.typeName, { color: tokens.foreground }]}>{type.name}</Text><Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{type.code || (type.isCustom ? 'Jenis khusus' : 'Jenis master')}{type.description ? ` · ${type.description}` : ''}</Text></View>
        <Text style={[styles.status, { color: type.isActive ? palette.success : palette.warning }]}>{type.isActive ? 'Aktif' : 'Nonaktif'}</Text>
        <AppActionMenuButton title="Aksi jenis produk" subtitle={type.name} items={[
          { key: 'edit', label: 'Ubah jenis', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: () => onEditType(type) },
          { key: 'toggle', label: type.isActive ? 'Nonaktifkan' : 'Aktifkan', icon: { ios: 'power', android: 'power_settings_new', web: 'power_settings_new' }, onPress: () => onToggleType(type) },
          { key: 'delete', label: 'Hapus jenis', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, onPress: () => onDeleteType(type), danger: true },
        ] as any} />
      </View>) : <Text style={[styles.empty, { color: tokens.textSoft }]}>Belum ada jenis produk untuk kategori ini.</Text>}
    </View>}
  </AppCard>;
}

const styles = StyleSheet.create({ card: { gap: 0 }, head: { flexDirection: 'row', alignItems: 'center', gap: 3 }, expand: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 }, icon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 3 }, name: { fontSize: 11, fontWeight: '800' }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 }, meta: { fontSize: 8, lineHeight: 11 }, code: { maxWidth: 100, overflow: 'hidden', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2, fontSize: 7, fontWeight: '800' }, status: { fontSize: 8, fontWeight: '800' }, typesPanel: { marginTop: 8, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, gap: 6 }, typeHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 1 }, typeTitle: { fontSize: 10, fontWeight: '900' }, addType: { minHeight: 29, paddingHorizontal: 8, borderRadius: 7 }, addTypeText: { fontSize: 8 }, typeRow: { minHeight: 45, flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5 }, typeIcon: { width: 25, height: 25, alignItems: 'center', justifyContent: 'center', borderRadius: 6 }, typeName: { fontSize: 9, fontWeight: '800' }, empty: { paddingVertical: 10, textAlign: 'center', fontSize: 9 } });
