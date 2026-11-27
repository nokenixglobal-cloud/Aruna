//==================================================================================
//apps\mobile\src\features\tenant-unit\configuration\brands\screens\BrandsScreen.tsx
//==================================================================================
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { BrandRecordCard } from '../components/BrandRecordCard';
import { useBrands } from '../hooks/useBrands';
import type { BrandDraft, BrandRecord, BrandScope } from '../types/brand.types';
import { brandDraftFromRecord, hasMasterBrandConfiguration } from '../utils/brand.utils';

type Props = BrandScope;
const EMPTY_DRAFT: BrandDraft = { name: '', kode: '', description: '' };

export function BrandsScreen({ contextUuid, contextName, mode }: Props) {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useBrands(token, { contextUuid, contextName, mode });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<BrandDraft>(EMPTY_DRAFT);
  const [editingRecord, setEditingRecord] = useState<BrandRecord | null>(null);
  const [deleteRecord, setDeleteRecord] = useState<BrandRecord | null>(null);
  const [defaultConfirmOpen, setDefaultConfirmOpen] = useState(false);
  const [operationError, setOperationError] = useState('');
  const hasDefault = hasMasterBrandConfiguration(data.records);

  const back = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/unit-konfigurasi` as any);
  const openCreate = () => { setOperationError(''); setDraft(EMPTY_DRAFT); setEditingRecord(null); setSheetOpen(true); };
  const openEdit = (record: BrandRecord) => { setOperationError(''); setDraft(brandDraftFromRecord(record)); setEditingRecord(record); setSheetOpen(true); };
  const save = async () => {
    try { await data.save(draft, editingRecord); setSheetOpen(false); setEditingRecord(null); setDraft(EMPTY_DRAFT); }
    catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Merek gagal disimpan.'); }
  };
  const remove = async () => {
    if (!deleteRecord) return;
    try { await data.remove(deleteRecord); setDeleteRecord(null); }
    catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Merek gagal dihapus.'); setDeleteRecord(null); }
  };
  const useDefault = async () => {
    try { await data.useDefault(); setDefaultConfirmOpen(false); }
    catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Merek default gagal diterapkan.'); setDefaultConfirmOpen(false); }
  };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Merek Produk" subtitle={<Text style={{ color: tokens.foreground, fontWeight: '800' }}>{contextName.trim() || (mode === 'TENANT' ? 'Tenant' : 'Company Unit')}</Text>} onBack={back} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang merek" onPress={() => void data.reload(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload(true)} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {!!data.error && <AppCard padding={11} radius={8} tone="soft" style={styles.errorCard}><Text style={[styles.errorTitle, { color: palette.danger }]}>Merek belum dapat dimuat</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>}
      {!!operationError && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.caption, { color: palette.danger }]}>{operationError}</Text></AppCard>}
      <View style={styles.listHeading}>
        <View style={[styles.listIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'tag', android: 'sell', web: 'sell' }} size={16} tintColor={palette.primary} /></View>
        <View style={styles.listCopy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>{`Daftar Merek ${contextName.trim() || (mode === 'TENANT' ? 'Tenant' : 'Company Unit')}`}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Merek master dan khusus yang tersedia pada katalog.</Text></View>
        <Text style={[styles.count, { color: tokens.textSoft }]}>{data.records.length} data</Text>
      </View>
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat merek…</Text></View>
        : data.records.length ? <View style={styles.records}>{data.records.map((record) => <BrandRecordCard key={record.id} record={record} busy={data.busyAction} onEdit={() => openEdit(record)} onDelete={() => { setOperationError(''); setDeleteRecord(record); }} />)}</View>
          : !data.error && <AppEmptyState icon={{ ios: 'tag', android: 'sell', web: 'sell' }} title="Belum ada merek" description="Terapkan merek default atau tambahkan merek khusus untuk katalog usaha." />}
    </ScrollView>

    <AppStickyActionCard style={styles.sticky}>
      <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>{hasDefault ? 'Merek master aktif' : 'Atur merek katalog'}</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>{hasDefault ? 'Anda tetap bisa menambah merek khusus.' : 'Gunakan default atau buat merek sendiri.'}</Text></View>
      {!hasDefault && <AppButton size="small" variant="outline" disabled={data.loading || data.busyAction} onPress={() => setDefaultConfirmOpen(true)} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} size={14} tintColor={palette.primary} /><Text style={[styles.buttonText, { color: palette.primary }]}>Default</Text></View></AppButton>}
      <AppButton size="small" disabled={data.loading} onPress={openCreate} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Brand</Text></View></AppButton>
    </AppStickyActionCard>

    <AppBottomSheet visible={sheetOpen} onClose={() => { if (!data.saving) { setSheetOpen(false); setEditingRecord(null); } }} title={editingRecord ? 'Ubah Merek' : 'Tambah Merek'} subtitle={`Merek katalog ${contextName.trim() || (mode === 'TENANT' ? 'Tenant' : 'Company Unit')}.`} scrollable maxHeight="84%" stickyFooter={<AppStickyActionCard dockStyle={styles.formFooterDock} style={styles.formFooterCard}><AppFormActions onCancel={() => { setSheetOpen(false); setEditingRecord(null); }} onSubmit={() => void save()} cancelDisabled={data.saving} submitDisabled={!draft.name.trim()} submitting={data.saving} style={{ flex: 1 }} /></AppStickyActionCard>}>
      <View style={styles.form}><AppTextInput label="Nama merek" required value={draft.name} onChangeText={(name) => setDraft((current) => ({ ...current, name }))} placeholder="Contoh: Aruna Fresh" /><AppTextInput label="Kode merek" value={draft.kode} onChangeText={(kode) => setDraft((current) => ({ ...current, kode }))} placeholder="Contoh: ARF" autoCapitalize="characters" /><AppTextArea label="Deskripsi" value={draft.description} onChangeText={(description) => setDraft((current) => ({ ...current, description }))} placeholder="Keterangan singkat tentang merek" minHeight={82} />{!!operationError && <Text style={[styles.caption, { color: palette.danger }]}>{operationError}</Text>}</View>
    </AppBottomSheet>
    <AppConfirmDialog visible={Boolean(deleteRecord)} title="Hapus merek?" description={`Merek “${deleteRecord?.name ?? ''}” akan dihapus dari konfigurasi.`} confirmLabel="Hapus" tone="danger" icon="trash" busy={data.busyAction} onClose={() => setDeleteRecord(null)} onConfirm={() => void remove()} />
    <AppConfirmDialog visible={defaultConfirmOpen} title="Terapkan merek default?" description="Merek dari master akan ditambahkan ke konfigurasi usaha. Anda tetap bisa menambah merek khusus setelahnya." confirmLabel="Terapkan" icon="publish" busy={data.busyAction} onClose={() => setDefaultConfirmOpen(false)} onConfirm={() => void useDefault()} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 16, gap: 10 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, errorCard: { gap: 6 }, errorTitle: { fontSize: 10, fontWeight: '800' }, caption: { fontSize: 8, lineHeight: 13 }, listHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }, listIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, listCopy: { flex: 1, minWidth: 0, gap: 2 }, listTitle: { fontSize: 12, fontWeight: '900' }, count: { fontSize: 8, fontWeight: '700' }, records: { gap: 6 }, loading: { minHeight: 125, alignItems: 'center', justifyContent: 'center', gap: 8 }, sticky: { gap: 6, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyButton: { minHeight: 36, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 3 }, buttonText: { fontSize: 9, fontWeight: '800' }, form: { gap: 13, paddingBottom: 8 }, formFooterDock: { paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0 }, formFooterCard: { minHeight: 48, gap: 8 }, formFooterButton: { flex: 1, justifyContent: 'center', minHeight: 38, borderRadius: 8 } });

