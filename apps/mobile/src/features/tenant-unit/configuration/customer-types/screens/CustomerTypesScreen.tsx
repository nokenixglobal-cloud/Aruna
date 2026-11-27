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
import { CustomerTypeForm } from '../components/CustomerTypeForm';
import { CustomerTypeSection } from '../components/CustomerTypeSection';
import { useCustomerTypes } from '../hooks/useCustomerTypes';
import { EMPTY_CUSTOMER_TYPE_DRAFT, type CustomerTypeDraft, type CustomerTypeRecord, type CustomerTypeScope } from '../types/customer-type.types';
import { draftFromCustomerType } from '../utils/customer-type.utils';

type Props = CustomerTypeScope;
export function CustomerTypesScreen({ contextUuid, contextName, mode, companyId }: Props) {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const data = useCustomerTypes(token, { contextUuid, contextName, mode, companyId });
  const [sheetOpen, setSheetOpen] = useState(false); const [draft, setDraft] = useState<CustomerTypeDraft>({ ...EMPTY_CUSTOMER_TYPE_DRAFT }); const [editing, setEditing] = useState<CustomerTypeRecord | null>(null); const [deleteTarget, setDeleteTarget] = useState<CustomerTypeRecord | null>(null); const [operationError, setOperationError] = useState('');
  const editable = mode === 'TENANT'; const contextLabel = contextName.trim() || (mode === 'TENANT' ? 'Tenant' : 'Unit Usaha');
  const globalTypes = useMemo(() => data.records.filter((item) => !item.unitUuid), [data.records]);
  const unitTypes = useMemo(() => data.records.filter((item) => item.unitUuid === contextUuid), [contextUuid, data.records]);
  const back = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/unit-konfigurasi` as any);
  const openCreate = () => { setOperationError(''); setEditing(null); setDraft({ ...EMPTY_CUSTOMER_TYPE_DRAFT }); setSheetOpen(true); };
  const openEdit = (record: CustomerTypeRecord) => { setOperationError(''); setEditing(record); setDraft(draftFromCustomerType(record)); setSheetOpen(true); };
  const closeForm = () => { if (data.saving) return; setSheetOpen(false); setEditing(null); setOperationError(''); };
  const save = async () => { setOperationError(''); try { await data.save(draft, editing); closeForm(); } catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Customer Type gagal disimpan.'); } };
  const remove = async () => { if (!deleteTarget) return; setOperationError(''); try { await data.remove(deleteTarget); setDeleteTarget(null); } catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Customer Type gagal dihapus.'); setDeleteTarget(null); } };
  const renderSection = (title: string, description: string, records: CustomerTypeRecord[]) => <CustomerTypeSection title={title} description={description} records={records} editable={editable} busy={data.deleting} onEdit={openEdit} onDelete={setDeleteTarget} />;

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Customer Type" subtitle={<Text style={{ color: tokens.foreground, fontWeight: '800' }}>{contextLabel}</Text>} onBack={back} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang Customer Type" onPress={() => void data.reload(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload(true)} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {!!data.error && <AppCard padding={11} radius={9} tone="soft" style={styles.errorCard}><Text style={[styles.errorTitle, { color: palette.danger }]}>Customer Type belum dapat dimuat</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>}
      {!!operationError && !sheetOpen && <AppCard padding={10} radius={9} tone="soft"><Text style={[styles.caption, { color: palette.danger }]}>{operationError}</Text></AppCard>}
      {mode === 'UNIT' && <AppCard padding={10} radius={9} style={styles.readOnlyNotice}><SymbolView name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }} size={16} tintColor={palette.primary} /><Text style={[styles.noticeText, { color: tokens.textSoft }]}>Customer Type dikelola oleh Company. Unit hanya dapat melihat tipe global dan tipe yang tersedia untuk unit ini.</Text></AppCard>}
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat Customer Type…</Text></View>
        : mode === 'TENANT' ? data.records.length ? <View style={styles.sections}>{renderSection(contextLabel, `${data.records.length} Customer Type tersedia`, data.records)}</View> : !data.error && <AppEmptyState icon={{ ios: 'person.2', android: 'groups', web: 'groups' }} title="Belum ada Customer Type" description="Tambahkan tipe pelanggan untuk mengatur diskon, limit kredit, dan tempo pembayaran." />
          : globalTypes.length || unitTypes.length ? <View style={styles.sections}>{globalTypes.length > 0 && renderSection('Global Perusahaan', 'Tipe yang dapat digunakan oleh seluruh unit.', globalTypes)}{unitTypes.length > 0 && renderSection(contextLabel, 'Customer Type khusus unit ini.', unitTypes)}</View> : !data.error && <AppEmptyState icon={{ ios: 'person.2', android: 'groups', web: 'groups' }} title="Belum ada Customer Type" description="Belum ada tipe global atau tipe khusus untuk unit ini." />}
    </ScrollView>

    {editable && <AppStickyActionCard style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Kelola Customer Type</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>Atur klasifikasi dan ketentuan pelanggan.</Text></View><AppButton size="small" disabled={data.loading || data.saving} onPress={openCreate} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah</Text></View></AppButton></AppStickyActionCard>}

    {editable && <AppBottomSheet visible={sheetOpen} onClose={closeForm} title={editing ? 'Ubah Customer Type' : 'Tambah Customer Type'} subtitle={`Customer Type untuk ${contextLabel}.`} scrollable maxHeight="94%" sheetStyle={styles.formSheet} contentContainerStyle={styles.formBody} stickyFooter={<AppFormActions onCancel={closeForm} onSubmit={() => void save()} cancelDisabled={data.saving} submitDisabled={!draft.name.trim()} submitting={data.saving} />}><CustomerTypeForm draft={draft} onChange={setDraft} contextName={contextLabel} error={operationError} /></AppBottomSheet>}
    <AppConfirmDialog visible={Boolean(deleteTarget)} title="Hapus Customer Type?" description={`“${deleteTarget?.name ?? ''}” akan dihapus dari konfigurasi pelanggan.`} confirmLabel="Hapus" tone="danger" icon="trash" busy={data.deleting} onClose={() => setDeleteTarget(null)} onConfirm={() => void remove()} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 17, gap: 10 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, errorCard: { gap: 6 }, errorTitle: { fontSize: 10, fontWeight: '800' }, caption: { fontSize: 8, lineHeight: 13 }, readOnlyNotice: { flexDirection: 'row', alignItems: 'center', gap: 7 }, noticeText: { flex: 1, fontSize: 8, lineHeight: 13 }, sections: { gap: 12 }, loading: { minHeight: 125, alignItems: 'center', justifyContent: 'center', gap: 8 }, sticky: { gap: 6, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyButton: { minHeight: 36, paddingHorizontal: 10, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 3 }, buttonText: { fontSize: 9, fontWeight: '800' }, formSheet: { paddingHorizontal: 14, borderTopLeftRadius: 17, borderTopRightRadius: 17 }, formBody: { paddingTop: 8, paddingBottom: 20 }, formFooter: { flexDirection: 'row', gap: 8, paddingBottom: 8 }, formFooterButton: { flex: 1, minWidth: 0, borderRadius: 7 }, formFooterLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }, formFooterText: { fontSize: 12, fontWeight: '800' } });


