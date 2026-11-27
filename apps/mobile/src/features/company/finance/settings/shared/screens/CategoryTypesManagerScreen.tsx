//===============================================================================================
//apps\mobile\src\features\company\finance\settings\shared\screens\CategoryTypesManagerScreen.tsx
//===============================================================================================
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import type { AppActionMenuItem } from '@/components/ui/buttons/AppActionMenuButton';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppIconButton } from '@/components/ui/buttons/AppIconButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useTheme } from '@/theme';
import { FinanceSettingsLayout } from '../components/FinanceSettingsLayout';
import type { CategoryTypeActionTarget, ManagedCategory, ManagedCategoryType } from '../types/category-types.types';

type Workspace = ReturnType<typeof import('../hooks/useCategoryTypesResource').useCategoryTypesResource>;
type Props = { title: string; description: string; categoryLabel: string; typeLabel: string; workspace: Workspace };

export function CategoryTypesManagerScreen({ title, description, categoryLabel, typeLabel, workspace }: Props) {
  const { palette, tokens } = useTheme();
  const [categoryForm, setCategoryForm] = useState<{ id?: string; name: string; description: string } | null>(null);
  const [typeForm, setTypeForm] = useState<{ id?: string; categoryId: string; categoryName: string; name: string; description: string } | null>(null);
  const [detail, setDetail] = useState<{ title: string; subtitle: string; description: string } | null>(null);
  const [actionTarget, setActionTarget] = useState<CategoryTypeActionTarget | null>(null);
  const [password, setPassword] = useState('');
  const activeCategoryCount = workspace.categories.filter((category) => category.isActive).length;
  const activeTypeCount = workspace.categories.reduce((count, category) => count + category.types.filter((type) => type.isActive).length, 0);

  const startCategoryCreate = () => { workspace.setError(''); setCategoryForm({ name: '', description: '' }); };
  const startCategoryEdit = (category: ManagedCategory) => { workspace.setError(''); setCategoryForm({ id: category.id, name: category.name, description: category.description }); };
  const startTypeCreate = (category: ManagedCategory) => { workspace.setError(''); setTypeForm({ categoryId: category.id, categoryName: category.name, name: '', description: '' }); };
  const startTypeEdit = (category: ManagedCategory, type: ManagedCategoryType) => { workspace.setError(''); setTypeForm({ id: type.id, categoryId: category.id, categoryName: category.name, name: type.name, description: type.description }); };

  const submitCategory = async () => {
    if (!categoryForm?.name.trim()) { workspace.setError(`Nama ${categoryLabel.toLocaleLowerCase('id-ID')} wajib diisi.`); return; }
    try { await workspace.saveCategory(categoryForm.id, { name: categoryForm.name.trim(), description: categoryForm.description.trim() }); setCategoryForm(null); }
    catch { /* Error is shown in the sheet. */ }
  };
  const submitType = async () => {
    if (!typeForm?.name.trim() || !typeForm.categoryId) { workspace.setError(`Nama ${typeLabel.toLocaleLowerCase('id-ID')} wajib diisi.`); return; }
    try { await workspace.saveType(typeForm.id, { categoryId: typeForm.categoryId, name: typeForm.name.trim(), description: typeForm.description.trim() }); setTypeForm(null); }
    catch { /* Error is shown in the sheet. */ }
  };
  const confirmAction = async () => {
    if (!actionTarget || !password.trim()) return;
    try { await workspace.performAction(actionTarget, password.trim()); setActionTarget(null); setPassword(''); }
    catch { /* Error is shown in the sheet. */ }
  };

  return <FinanceSettingsLayout title={title} subtitle={description} backToHome onRefresh={() => void workspace.load(true)} refreshing={workspace.refreshing} stickyFooter={<AppStickyActionCard style={styles.stickyAction}>
      <View style={[styles.iconWell, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'square.stack.3d.up', android: 'layers', web: 'layers' }} size={17} tintColor={palette.primary} /></View>
      <View style={styles.copy}><Text style={[styles.actionTitle, { color: tokens.foreground }]}>Kelola {categoryLabel.toLocaleLowerCase('id-ID')}</Text></View>
      {workspace.defaultAvailable ? <AppButton size="small" variant="outline" loading={workspace.defaultLoading} disabled={workspace.loading || workspace.defaultLoading} onPress={() => void workspace.useDefaultData().catch(() => undefined)} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} size={13} tintColor={palette.primary} /><Text style={[styles.outlineButtonText, { color: palette.primary }]}>Default</Text></View></AppButton> : null}
      <AppButton accessibilityLabel={`Tambah ${categoryLabel.toLocaleLowerCase('id-ID')}`} size="small" disabled={workspace.loading || workspace.saving} onPress={startCategoryCreate} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>{categoryLabel}</Text></View></AppButton>
    </AppStickyActionCard>}>
    <View style={styles.metrics}>
      <SummaryMetricCard label="Kategori aktif" value={activeCategoryCount} icon="grid" accentColor={palette.primary} />
      <SummaryMetricCard label="Jenis aktif" value={activeTypeCount} icon="layers" accentColor={palette.info} />
    </View>
    <View style={styles.listHeading}>
      <View style={[styles.listIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'list.bullet.rectangle', android: 'view_list', web: 'view_list' }} size={15} tintColor={palette.primary} /></View>
      <View style={styles.copy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>Daftar Kategori &amp; Jenis</Text></View>
    </View>
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat kategori…</Text></View> : workspace.categories.length === 0 ? <AppEmptyState title={`Belum ada ${categoryLabel.toLocaleLowerCase('id-ID')}`} description={workspace.defaultAvailable ? 'Gunakan data default atau tombol +Kategori di bagian bawah untuk memulai.' : `Gunakan tombol +Kategori di bagian bawah untuk mengelompokkan ${typeLabel.toLocaleLowerCase('id-ID')}.`} icon={{ ios: 'square.stack.3d.up', android: 'layers', web: 'layers' }} /> : <View style={styles.list}>{workspace.categories.map((category, index) => renderCategory(category, index, typeLabel, workspace, tokens, palette, startCategoryEdit, startTypeCreate, startTypeEdit, (item) => setDetail({ title: item.name, subtitle: categoryLabel, description: item.description }), (category, type) => setDetail({ title: type.name, subtitle: `${typeLabel} · ${category.name}`, description: type.description }), setActionTarget, setPassword))}</View>}

    <AppBottomSheet visible={Boolean(categoryForm)} onClose={() => !workspace.saving && setCategoryForm(null)} title={`${categoryForm?.id ? 'Ubah' : 'Tambah'} ${categoryLabel.toLocaleLowerCase('id-ID')}`} subtitle="Kategori dipakai sebagai kelompok untuk transaksi." scrollable maxHeight="80%" stickyFooter={<AppFormActions onCancel={() => setCategoryForm(null)} onSubmit={() => void submitCategory()} cancelDisabled={workspace.saving} submitDisabled={!categoryForm?.name.trim()} submitting={workspace.saving} />}>
      {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
      <AppTextInput label="Nama kategori" value={categoryForm?.name ?? ''} onChangeText={(name) => setCategoryForm((form) => form ? { ...form, name } : form)} placeholder={`Contoh: ${title.includes('Pemasukan') ? 'Penjualan' : 'Operasional'}`} required />
      <AppTextArea label="Keterangan (opsional)" value={categoryForm?.description ?? ''} onChangeText={(description) => setCategoryForm((form) => form ? { ...form, description } : form)} placeholder="Keterangan kategori" minHeight={68} />
    </AppBottomSheet>

    <AppBottomSheet visible={Boolean(typeForm)} onClose={() => !workspace.saving && setTypeForm(null)} title={`${typeForm?.id ? 'Ubah' : 'Tambah'} ${typeLabel.toLocaleLowerCase('id-ID')}`} subtitle={typeForm?.categoryName ? `Kategori: ${typeForm.categoryName}` : undefined} scrollable maxHeight="80%" stickyFooter={<AppFormActions onCancel={() => setTypeForm(null)} onSubmit={() => void submitType()} cancelDisabled={workspace.saving} submitDisabled={!typeForm?.name.trim()} submitting={workspace.saving} />}>
      {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
      <AppTextInput label={`Nama ${typeLabel.toLocaleLowerCase('id-ID')}`} value={typeForm?.name ?? ''} onChangeText={(name) => setTypeForm((form) => form ? { ...form, name } : form)} placeholder={title.includes('Pemasukan') ? 'Contoh: Penjualan tunai' : 'Contoh: Listrik'} required />
      <AppTextArea label="Keterangan (opsional)" value={typeForm?.description ?? ''} onChangeText={(description) => setTypeForm((form) => form ? { ...form, description } : form)} placeholder={`Keterangan ${typeLabel.toLocaleLowerCase('id-ID')}`} minHeight={68} />
    </AppBottomSheet>

    <AppBottomSheet visible={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.title ?? ''} subtitle={detail?.subtitle} maxHeight="60%">
      <AppCard padding={11} radius={8} tone="soft"><Text style={[styles.detailText, { color: tokens.foreground }]}>{detail?.description?.trim() || 'Tidak ada keterangan tambahan.'}</Text></AppCard>
    </AppBottomSheet>

    <AppBottomSheet visible={Boolean(actionTarget)} onClose={() => !workspace.saving && setActionTarget(null)} title="Konfirmasi aksi" subtitle={`${actionTarget?.action === 'delete' ? 'Hapus' : actionTarget?.nextStatus ? 'Aktifkan' : 'Nonaktifkan'} ${actionTarget?.entity} “${actionTarget?.label ?? ''}”. Masukkan password owner untuk melanjutkan.`} maxHeight="62%" stickyFooter={<AppFormActions onCancel={() => setActionTarget(null)} onSubmit={() => void confirmAction()} cancelDisabled={workspace.saving} submitDisabled={!password.trim()} submitting={workspace.saving} submitLabel="Konfirmasi" />}>
      {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
      <AppTextInput label="Password owner" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" required placeholder="Masukkan password owner" />
    </AppBottomSheet>
  </FinanceSettingsLayout>;
}

function renderCategory(category: ManagedCategory, index: number, typeLabel: string, workspace: Workspace, tokens: ReturnType<typeof useTheme>['tokens'], palette: ReturnType<typeof useTheme>['palette'], onEdit: (category: ManagedCategory) => void, onAddType: (category: ManagedCategory) => void, onEditType: (category: ManagedCategory, type: ManagedCategoryType) => void, onShowCategoryDetail: (category: ManagedCategory) => void, onShowTypeDetail: (category: ManagedCategory, type: ManagedCategoryType) => void, setTarget: (target: CategoryTypeActionTarget) => void, setPassword: (value: string) => void) {
  const expanded = workspace.openCategoryId === category.id;
  const categoryActions: AppActionMenuItem[] = [
    { key: 'edit', label: 'Edit kategori', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: () => onEdit(category) },
    { key: 'toggle', label: category.isActive ? 'Nonaktifkan' : 'Aktifkan', icon: { ios: 'power', android: 'power_settings_new', web: 'power_settings_new' }, onPress: () => { setPassword(''); setTarget({ entity: 'kategori', action: 'toggle', id: category.id, nextStatus: !category.isActive, label: category.name }); } },
    { key: 'delete', label: 'Hapus kategori', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, danger: true, onPress: () => { setPassword(''); setTarget({ entity: 'kategori', action: 'delete', id: category.id, label: category.name }); } },
  ];
  return <View key={category.id} style={[styles.categoryItem, { borderBottomColor: tokens.borderSoft }]}>
    <View style={styles.categoryHeader}>
      <AppIconButton label={`${expanded ? 'Tutup' : 'Buka'} kategori ${category.name}`} hint={`${expanded ? 'Sembunyikan' : 'Tampilkan'} daftar jenis`} variant="ghost" size="small" onPress={() => workspace.toggleCategoryOpen(category.id)} style={styles.expandButton}>
        <SymbolView name={expanded ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' } : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} />
      </AppIconButton>
      <Pressable accessibilityRole="button" accessibilityLabel={`Lihat keterangan kategori ${category.name}`} onPress={() => onShowCategoryDetail(category)} style={styles.categoryInfo}>
        <View style={styles.categoryTitleRow}><Text style={[styles.index, { color: tokens.textSoft }]}>{index + 1}.</Text><Text numberOfLines={1} style={[styles.categoryName, { color: tokens.foreground }]}>{category.name}</Text><Text style={[styles.state, { color: category.isActive ? palette.success : tokens.textSoft }]}>{category.isActive ? 'Aktif' : 'Nonaktif'}</Text></View>
        {!!category.description && <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.categoryDescription, { color: tokens.textSoft }]}>{category.description}</Text>}
      </Pressable>
      <AppActionMenuButton title="Aksi kategori" subtitle={category.name} items={categoryActions} accessibilityLabel={`Aksi ${category.name}`} />
    </View>
    {expanded ? <View style={[styles.typesArea, { borderTopColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}>
      {category.types.length ? category.types.map((type, typeIndex) => {
        const actions: AppActionMenuItem[] = [
          { key: 'edit', label: 'Edit jenis', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: () => onEditType(category, type) },
          { key: 'toggle', label: type.isActive ? 'Nonaktifkan' : 'Aktifkan', icon: { ios: 'power', android: 'power_settings_new', web: 'power_settings_new' }, onPress: () => { setPassword(''); setTarget({ entity: 'jenis', action: 'toggle', id: type.id, nextStatus: !type.isActive, label: type.name }); } },
          { key: 'delete', label: 'Hapus jenis', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, danger: true, onPress: () => { setPassword(''); setTarget({ entity: 'jenis', action: 'delete', id: type.id, label: type.name }); } },
        ];
        return <View key={type.id} style={[styles.typeRow, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.index, { color: tokens.textSoft }]}>{typeIndex + 1}.</Text><Pressable accessibilityRole="button" accessibilityLabel={`Lihat keterangan ${typeLabel.toLocaleLowerCase('id-ID')} ${type.name}`} onPress={() => onShowTypeDetail(category, type)} style={styles.typeCopy}><View style={styles.typeTitleRow}><Text numberOfLines={1} style={[styles.typeName, { color: tokens.foreground }]}>{type.name}</Text><Text style={[styles.state, { color: type.isActive ? palette.success : tokens.textSoft }]}>{type.isActive ? 'Aktif' : 'Nonaktif'}</Text></View>{type.description ? <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.typeDescription, { color: tokens.textSoft }]}>{type.description}</Text> : null}</Pressable><AppActionMenuButton title="Aksi jenis" subtitle={type.name} items={actions} accessibilityLabel={`Aksi ${type.name}`} />
        </View>;
      }) : <Text style={[styles.emptyTypes, { color: tokens.textSoft }]}>Belum ada jenis {titleCase(typeLabel)}. Tambahkan jenis untuk kategori ini.</Text>}
      <View style={styles.addTypeRow}><AppButton accessibilityLabel={`Tambah ${typeLabel.toLocaleLowerCase('id-ID')}`} variant="outline" size="small" onPress={() => onAddType(category)} style={styles.addTypeButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={13} tintColor={palette.primary} /><Text style={[styles.addTypeButtonText, { color: palette.primary }]}>{typeLabel}</Text></View></AppButton></View>
    </View> : null}
  </View>;
}

function titleCase(value: string) { return value ? `${value[0].toLocaleUpperCase('id-ID')}${value.slice(1)}` : value; }

const styles = StyleSheet.create({
  stickyAction: { gap: 6, paddingHorizontal: 8 }, stickyButton: { minHeight: 36, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 9, fontWeight: '800' }, outlineButtonText: { fontSize: 9, fontWeight: '800' },
  iconWell: { width: 33, height: 33, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 3 }, actionTitle: { fontSize: 9, fontWeight: '800' }, caption: { fontSize: 8, lineHeight: 12 }, detailText: { fontSize: 10, lineHeight: 16 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, listHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 }, listIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, listTitle: { fontSize: 10, fontWeight: '800' },
  list: { gap: 0 }, categoryItem: { overflow: 'hidden', borderBottomWidth: StyleSheet.hairlineWidth }, categoryHeader: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 2, paddingVertical: 8 }, expandButton: { width: 26, minWidth: 26, height: 34, minHeight: 34, paddingHorizontal: 0, paddingVertical: 0, alignItems: 'center', justifyContent: 'center' }, categoryInfo: { flex: 1, minWidth: 0, gap: 3, paddingVertical: 2 }, categoryTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  index: { fontSize: 8, fontWeight: '700' }, categoryName: { flex: 1, minWidth: 0, fontSize: 10, fontWeight: '800' }, state: { fontSize: 7, fontWeight: '800' }, categoryDescription: { fontSize: 8, lineHeight: 11 }, typesArea: { borderTopWidth: StyleSheet.hairlineWidth, paddingLeft: 38, paddingRight: 9, paddingTop: 4 }, typeRow: { minHeight: 47, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 6 }, typeCopy: { flex: 1, minWidth: 0, gap: 2 }, typeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, typeName: { flex: 1, minWidth: 0, fontSize: 9, fontWeight: '700' }, typeDescription: { fontSize: 8, lineHeight: 11 }, emptyTypes: { paddingVertical: 13, textAlign: 'center', fontSize: 8, lineHeight: 12 }, addTypeRow: { alignItems: 'flex-end', marginRight: -9, paddingVertical: 8 }, addTypeButton: { minHeight: 30, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7 }, addTypeButtonText: { fontSize: 9, fontWeight: '800' }, loading: { minHeight: 100, alignItems: 'center', justifyContent: 'center', gap: 7 }, error: { fontSize: 9, lineHeight: 14 },
});
