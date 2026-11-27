import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { ProductCategoryCard } from '../components/ProductCategoryCard';
import { ProductConfigurationForm } from '../components/ProductConfigurationForm';
import { useProductConfiguration } from '../hooks/useProductConfiguration';
import type { ProductCategoryRecord, ProductConfigurationAction, ProductConfigurationDraft, ProductTypeRecord } from '../types/product-configuration.types';
import { draftFromRecord, EMPTY_PRODUCT_CONFIGURATION_DRAFT, hasAllMasterProductConfiguration } from '../utils/product-configuration.utils';

type Props = { contextUuid: string; contextName: string; mode: 'TENANT' | 'UNIT'; companyId?: string | null };

export function ProductConfigurationScreen({ contextUuid, contextName, mode, companyId }: Props) {
  const { token } = useAuth(); const { palette, tokens } = useTheme();
  const data = useProductConfiguration(token, { contextUuid, contextName, mode, companyId });
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [formKind, setFormKind] = useState<'category' | 'type'>('category');
  const [formCategory, setFormCategory] = useState<ProductCategoryRecord | null>(null);
  const [editingCategory, setEditingCategory] = useState<ProductCategoryRecord | null>(null);
  const [editingType, setEditingType] = useState<ProductTypeRecord | null>(null);
  const [draft, setDraft] = useState<ProductConfigurationDraft>({ ...EMPTY_PRODUCT_CONFIGURATION_DRAFT });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<ProductConfigurationAction | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [defaultConfirmOpen, setDefaultConfirmOpen] = useState(false);
  const [operationError, setOperationError] = useState('');
  const hasDefault = hasAllMasterProductConfiguration(data.categories, data.types, data.masterCategories, data.masterTypes);
  const typeCounts = useMemo(() => data.types.reduce<Record<string, number>>((all, type) => { all[type.categoryConfigurationId] = (all[type.categoryConfigurationId] ?? 0) + 1; return all; }, {}), [data.types]);
  const contextLabel = contextName.trim() || (mode === 'TENANT' ? 'Tenant' : 'Company Unit');
  const back = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/unit-konfigurasi` as any);

  const openCategory = (record?: ProductCategoryRecord | null) => { setOperationError(''); setFormKind('category'); setFormCategory(null); setEditingCategory(record ?? null); setEditingType(null); setDraft(draftFromRecord(record)); setSheetOpen(true); };
  const openType = (category: ProductCategoryRecord, record?: ProductTypeRecord | null) => { setOperationError(''); setFormKind('type'); setFormCategory(category); setEditingCategory(null); setEditingType(record ?? null); setDraft(draftFromRecord(record)); setSheetOpen(true); };
  const closeForm = () => { if (data.saving) return; setSheetOpen(false); setEditingCategory(null); setEditingType(null); setFormCategory(null); };
  const save = async () => {
    setOperationError('');
    try { if (formKind === 'category') await data.saveCategory(draft, editingCategory); else if (formCategory) await data.saveType(formCategory, draft, editingType); closeForm(); }
    catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Konfigurasi produk gagal disimpan.'); }
  };
  const confirmSelectedAction = async () => {
    if (!selectedAction) return;
    setActionBusy(true); setOperationError('');
    try {
      const record = selectedAction.type ?? selectedAction.category;
      if (selectedAction.action === 'delete') await data.remove(selectedAction.kind, record);
      else await data.toggle(selectedAction.kind, record);
      setSelectedAction(null);
    } catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Aksi konfigurasi gagal diproses.'); setSelectedAction(null); }
    finally { setActionBusy(false); }
  };
  const useDefault = async () => {
    setOperationError('');
    try { await data.useDefault(); setDefaultConfirmOpen(false); }
    catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Konfigurasi default gagal diterapkan.'); setDefaultConfirmOpen(false); }
  };
  const actionRecord = selectedAction?.type ?? selectedAction?.category;
  const actionTitle = selectedAction?.action === 'delete' ? `Hapus ${selectedAction.kind === 'category' ? 'kategori' : 'jenis'} produk?` : `${actionRecord && 'isActive' in actionRecord && actionRecord.isActive ? 'Nonaktifkan' : 'Aktifkan'} ${selectedAction?.kind === 'category' ? 'kategori' : 'jenis'}?`;
  const actionDescription = selectedAction?.action === 'delete'
    ? `“${actionRecord?.name ?? ''}” akan dihapus dari konfigurasi produk. Jika masih digunakan, server dapat menolak penghapusan.`
    : `Status “${actionRecord?.name ?? ''}” akan diubah.`;

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Konfigurasi Produk" subtitle={<Text style={{ color: tokens.foreground, fontWeight: '800' }}>{contextLabel}</Text>} onBack={back} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang konfigurasi produk" onPress={() => void data.reload(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload(true)} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {!!data.error && <AppCard padding={11} radius={9} tone="soft" style={styles.errorCard}><Text style={[styles.errorTitle, { color: palette.danger }]}>Konfigurasi produk belum dapat dimuat</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>}
      {!!operationError && !sheetOpen && <AppCard padding={10} radius={9} tone="soft"><Text style={[styles.caption, { color: palette.danger }]}>{operationError}</Text></AppCard>}
      <View style={styles.listHeading}>
        <View style={[styles.listIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'square.grid.2x2', android: 'category', web: 'category' }} size={17} tintColor={palette.primary} /></View>
        <View style={styles.listCopy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>{`Daftar Kategori ${contextLabel}`}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Kategori dan jenis produk yang tersedia di katalog.</Text></View>
        <Text style={[styles.count, { color: tokens.textSoft }]}>{data.categories.length} kategori</Text>
      </View>
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat konfigurasi produk…</Text></View>
        : data.categories.length ? <View style={styles.records}>{data.categories.map((category) => <ProductCategoryCard key={category.id} record={category} types={data.types.filter((type) => type.categoryConfigurationId === category.id)} expanded={expandedCategory === category.id} busy={data.busyId === category.id} onExpand={() => setExpandedCategory((current) => current === category.id ? null : category.id)} onAddType={() => openType(category)} onEdit={() => openCategory(category)} onToggle={() => setSelectedAction({ kind: 'category', action: 'toggle', category })} onDelete={() => setSelectedAction({ kind: 'category', action: 'delete', category })} onEditType={(type) => openType(category, type)} onToggleType={(type) => setSelectedAction({ kind: 'type', action: 'toggle', category, type })} onDeleteType={(type) => setSelectedAction({ kind: 'type', action: 'delete', category, type })} />)}</View>
          : !data.error && <AppEmptyState icon={{ ios: 'square.grid.2x2', android: 'category', web: 'category' }} title="Belum ada kategori" description="Terapkan kategori master sebagai awal atau tambahkan kategori khusus untuk katalog." />}
    </ScrollView>

    <AppStickyActionCard style={styles.sticky}>
      <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>{hasDefault ? 'Konfigurasi master tersedia' : 'Atur kategori produk'}</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>{hasDefault ? 'Anda tetap bisa menambah kategori khusus.' : 'Terapkan master atau susun kategori sendiri.'}</Text></View>
      {!hasDefault && <AppButton size="small" variant="outline" disabled={data.loading || data.saving} onPress={() => setDefaultConfirmOpen(true)} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} size={14} tintColor={palette.primary} /><Text style={[styles.buttonText, { color: palette.primary }]}>Default</Text></View></AppButton>}
      <AppButton size="small" disabled={data.loading || data.saving} onPress={() => openCategory()} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Kategori</Text></View></AppButton>
    </AppStickyActionCard>

    <AppBottomSheet visible={sheetOpen} onClose={closeForm} title={`${editingCategory || editingType ? 'Ubah' : 'Tambah'} ${formKind === 'category' ? 'Kategori' : 'Jenis Produk'}`} subtitle={formKind === 'category' ? `Kategori katalog ${contextLabel}.` : `Jenis produk untuk kategori ${formCategory?.name ?? ''}.`} scrollable maxHeight="86%" stickyFooter={<AppStickyActionCard dockStyle={styles.formFooterDock} style={styles.formFooterCard}><AppFormActions onCancel={closeForm} onSubmit={() => void save()} cancelDisabled={data.saving} submitDisabled={!draft.name.trim()} submitting={data.saving} style={{ flex: 1 }} /></AppStickyActionCard>}>
      <ProductConfigurationForm draft={draft} onChange={setDraft} error={operationError} categoryName={formKind === 'type' ? formCategory?.name : undefined} />
    </AppBottomSheet>
    <AppConfirmDialog visible={Boolean(selectedAction)} title={actionTitle || 'Konfirmasi aksi'} description={actionDescription} confirmLabel={selectedAction?.action === 'delete' ? 'Hapus' : actionRecord && 'isActive' in actionRecord && actionRecord.isActive ? 'Nonaktifkan' : 'Aktifkan'} tone={selectedAction?.action === 'delete' ? 'danger' : 'primary'} icon={selectedAction?.action === 'delete' ? 'trash' : actionRecord && 'isActive' in actionRecord && actionRecord.isActive ? 'pause' : 'play'} busy={actionBusy} onClose={() => setSelectedAction(null)} onConfirm={() => void confirmSelectedAction()} />
    <AppConfirmDialog visible={defaultConfirmOpen} title="Terapkan konfigurasi default?" description="Kategori dan jenis produk dari master akan ditambahkan jika belum tersedia. Data khusus yang sudah dibuat tetap dipertahankan." confirmLabel="Terapkan" icon="publish" busy={data.saving} onClose={() => setDefaultConfirmOpen(false)} onConfirm={() => void useDefault()} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 18, gap: 10 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, errorCard: { gap: 6 }, errorTitle: { fontSize: 10, fontWeight: '800' }, caption: { fontSize: 8, lineHeight: 13 }, listHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }, listIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, listCopy: { flex: 1, minWidth: 0, gap: 2 }, listTitle: { fontSize: 12, fontWeight: '900' }, count: { fontSize: 8, fontWeight: '700' }, records: { gap: 7 }, loading: { minHeight: 125, alignItems: 'center', justifyContent: 'center', gap: 8 }, sticky: { gap: 6, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyButton: { minHeight: 36, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 3 }, buttonText: { fontSize: 9, fontWeight: '800' }, formFooterDock: { paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0 }, formFooterCard: { minHeight: 48, gap: 8 }, formFooterButton: { flex: 1, justifyContent: 'center', minHeight: 38, borderRadius: 8 } });

