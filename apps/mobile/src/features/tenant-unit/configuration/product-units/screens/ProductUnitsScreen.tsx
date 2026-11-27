import { useState } from 'react';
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
import { ProductUnitForm } from '../components/ProductUnitForm';
import { ProductUnitRecordCard } from '../components/ProductUnitRecordCard';
import { useProductUnits } from '../hooks/useProductUnits';
import type { ProductUnitAction, ProductUnitDraft, ProductUnitRecord, ProductUnitScope } from '../types/product-unit.types';
import { EMPTY_PRODUCT_UNIT_DRAFT } from '../types/product-unit.types';
import { productUnitDraft } from '../utils/product-unit.utils';

type Props = ProductUnitScope;
export function ProductUnitsScreen({ contextUuid, contextName, mode }: Props) {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const data = useProductUnits(token, { contextUuid, contextName, mode });
  const [sheetOpen, setSheetOpen] = useState(false); const [draft, setDraft] = useState<ProductUnitDraft>({ ...EMPTY_PRODUCT_UNIT_DRAFT }); const [editing, setEditing] = useState<ProductUnitRecord | null>(null); const [selectedAction, setSelectedAction] = useState<{ record: ProductUnitRecord; action: ProductUnitAction } | null>(null); const [actionBusy, setActionBusy] = useState(false); const [operationError, setOperationError] = useState('');
  const hasDefault = data.records.some((record) => Boolean(record.masterProductUnitId)); const contextLabel = contextName.trim() || (mode === 'TENANT' ? 'Tenant' : 'Unit Usaha');
  const back = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/unit-konfigurasi` as any);
  const openCreate = () => { setOperationError(''); setEditing(null); setDraft({ ...EMPTY_PRODUCT_UNIT_DRAFT }); setSheetOpen(true); };
  const openEdit = (record: ProductUnitRecord) => { setOperationError(''); setEditing(record); setDraft(productUnitDraft(record)); setSheetOpen(true); };
  const closeForm = () => { if (data.saving) return; setSheetOpen(false); setEditing(null); setOperationError(''); };
  const save = async () => { setOperationError(''); try { await data.save(draft, editing); closeForm(); } catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Satuan produk gagal disimpan.'); } };
  const confirmAction = async () => { if (!selectedAction) return; setActionBusy(true); setOperationError(''); try { await data.action(selectedAction.record, selectedAction.action); setSelectedAction(null); } catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Aksi satuan gagal diproses.'); setSelectedAction(null); } finally { setActionBusy(false); } };
  const applyDefault = async () => { setOperationError(''); try { await data.useDefault(); } catch { /* Error sudah ditampilkan oleh hook. */ } };
  const actionIsDelete = selectedAction?.action === 'delete';
  const actionTitle = actionIsDelete ? 'Hapus Satuan Produk?' : selectedAction?.record.isActive ? 'Nonaktifkan Satuan?' : 'Aktifkan Satuan?';
  const actionDescription = actionIsDelete ? `Satuan “${selectedAction?.record.name ?? ''}” akan dihapus dari konfigurasi. Tindakan ini tidak dapat dibatalkan.` : `Status satuan “${selectedAction?.record.name ?? ''}” akan diubah.`;

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Satuan Produk" subtitle={<Text style={{ color: tokens.foreground, fontWeight: '800' }}>{contextLabel}</Text>} onBack={back} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang satuan produk" onPress={() => void data.reload(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload(true)} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {!!data.error && <AppCard padding={11} radius={9} tone="soft" style={styles.errorCard}><Text style={[styles.errorTitle, { color: palette.danger }]}>Satuan produk belum dapat dimuat</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>}
      {!!operationError && <AppCard padding={10} radius={9} tone="soft"><Text style={[styles.caption, { color: palette.danger }]}>{operationError}</Text></AppCard>}
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat satuan produk…</Text></View>
        : data.records.length ? <View style={styles.records}>{data.records.map((record) => <ProductUnitRecordCard key={record.id} record={record} busy={data.busyId === record.id} onEdit={() => openEdit(record)} onToggle={() => setSelectedAction({ record, action: 'toggle' })} onDelete={() => setSelectedAction({ record, action: 'delete' })} />)}</View>
          : !data.error && <AppEmptyState icon={{ ios: 'ruler', android: 'straighten', web: 'straighten' }} title="Belum ada satuan produk" description="Terapkan satuan default atau tambahkan satuan khusus untuk katalog." />}
    </ScrollView>
    <AppStickyActionCard style={styles.sticky}>
      <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Kelola satuan produk</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>Gunakan default atau tambahkan satuan khusus.</Text></View>
      {!hasDefault && <AppButton size="small" variant="outline" disabled={data.loading || data.applyingDefault} loading={data.applyingDefault} onPress={() => void applyDefault()} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} size={14} tintColor={palette.primary} /><Text style={[styles.outlineButtonText, { color: palette.primary }]}>Default</Text></View></AppButton>}
      <AppButton size="small" disabled={data.loading || data.saving} onPress={openCreate} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah</Text></View></AppButton>
    </AppStickyActionCard>
    <AppBottomSheet visible={sheetOpen} onClose={closeForm} title={editing ? 'Ubah Satuan Produk' : 'Tambah Satuan Produk'} subtitle={`Satuan produk untuk ${contextLabel}.`} scrollable maxHeight="94%" sheetStyle={styles.formSheet} contentContainerStyle={styles.formBody} stickyFooter={<AppFormActions onCancel={closeForm} onSubmit={() => void save()} cancelDisabled={data.saving} submitDisabled={!draft.name.trim()} submitting={data.saving} />}><ProductUnitForm draft={draft} onChange={setDraft} contextName={contextLabel} mode={mode} error={operationError} /></AppBottomSheet>
    <AppConfirmDialog visible={Boolean(selectedAction)} title={actionTitle || 'Konfirmasi aksi'} description={actionDescription} confirmLabel={actionIsDelete ? 'Hapus' : selectedAction?.record.isActive ? 'Nonaktifkan' : 'Aktifkan'} tone={actionIsDelete ? 'danger' : 'primary'} icon={actionIsDelete ? 'trash' : selectedAction?.record.isActive ? 'pause' : 'play'} busy={actionBusy} onClose={() => setSelectedAction(null)} onConfirm={() => void confirmAction()} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 17, gap: 9 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, errorCard: { gap: 6 }, errorTitle: { fontSize: 10, fontWeight: '800' }, caption: { fontSize: 8, lineHeight: 13 }, records: { gap: 6 }, loading: { minHeight: 125, alignItems: 'center', justifyContent: 'center', gap: 8 }, sticky: { gap: 6, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyButton: { minHeight: 36, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 3 }, buttonText: { fontSize: 9, fontWeight: '800' }, outlineButtonText: { fontSize: 9, fontWeight: '800' }, formSheet: { paddingHorizontal: 14, borderTopLeftRadius: 17, borderTopRightRadius: 17 }, formBody: { paddingTop: 8, paddingBottom: 20 }, formFooter: { flexDirection: 'row', gap: 8, paddingBottom: 8 }, formFooterButton: { flex: 1, minWidth: 0, borderRadius: 7 }, formFooterLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }, formFooterText: { fontSize: 12, fontWeight: '800' } });


