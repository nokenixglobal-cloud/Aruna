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
import { PaymentMethodForm } from '../components/PaymentMethodForm';
import { PaymentMethodRecordCard } from '../components/PaymentMethodRecordCard';
import { usePaymentMethods } from '../hooks/usePaymentMethods';
import type { PaymentMethodAction, PaymentMethodDraft, PaymentMethodRecord, PaymentMethodScope } from '../types/payment-method.types';
import { EMPTY_PAYMENT_METHOD_DRAFT } from '../types/payment-method.types';

type Props = PaymentMethodScope;
export function PaymentMethodsScreen({ contextUuid, contextName }: Props) {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const data = usePaymentMethods(token, { contextUuid, contextName });
  const [sheetOpen, setSheetOpen] = useState(false); const [draft, setDraft] = useState<PaymentMethodDraft>({ ...EMPTY_PAYMENT_METHOD_DRAFT }); const [editing, setEditing] = useState<PaymentMethodRecord | null>(null); const [detail, setDetail] = useState<PaymentMethodRecord | null>(null); const [selectedAction, setSelectedAction] = useState<{ record: PaymentMethodRecord; action: PaymentMethodAction } | null>(null); const [actionBusy, setActionBusy] = useState(false); const [operationError, setOperationError] = useState('');
  const tenantName = contextName.trim() || 'Tenant';
  const back = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/unit-konfigurasi` as any);
  const getTypeLabel = (value: string) => data.typeOptions.find((option) => option.value.toUpperCase() === value.toUpperCase())?.label ?? value;
  const openCreate = () => { setOperationError(''); setEditing(null); setDraft({ ...EMPTY_PAYMENT_METHOD_DRAFT }); setSheetOpen(true); };
  const openEdit = (record: PaymentMethodRecord) => { setOperationError(''); setEditing(record); setDraft({ name: record.name, type: record.type, description: record.description }); setSheetOpen(true); };
  const closeForm = () => { if (data.saving) return; setSheetOpen(false); setEditing(null); setOperationError(''); };
  const save = async () => { setOperationError(''); try { await data.save(draft, editing); closeForm(); } catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Metode pembayaran gagal disimpan.'); } };
  const confirmAction = async () => { if (!selectedAction) return; setActionBusy(true); setOperationError(''); try { await data.action(selectedAction.record, selectedAction.action); setSelectedAction(null); } catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Aksi metode pembayaran gagal diproses.'); setSelectedAction(null); } finally { setActionBusy(false); } };
  const deleting = selectedAction?.action === 'delete'; const active = selectedAction?.record.isActive ?? false;
  const confirmTitle = deleting ? 'Hapus metode pembayaran?' : active ? 'Nonaktifkan metode pembayaran?' : 'Aktifkan metode pembayaran?';
  const confirmDescription = deleting ? `Metode “${selectedAction?.record.name ?? ''}” akan dihapus dan tidak dapat dikembalikan.` : active ? `Metode “${selectedAction?.record.name ?? ''}” akan dinonaktifkan.` : `Metode “${selectedAction?.record.name ?? ''}” akan diaktifkan kembali.`;

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Metode Pembayaran" subtitle={<Text style={{ color: tokens.foreground, fontWeight: '800' }}>{tenantName}</Text>} onBack={back} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang metode pembayaran" onPress={() => void data.reload(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload(true)} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {!!data.error && !operationError && <AppCard padding={11} radius={9} tone="soft" style={styles.errorCard}><Text style={[styles.errorTitle, { color: palette.danger }]}>Metode pembayaran belum dapat dimuat</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>}
      {!!operationError && !sheetOpen && <AppCard padding={10} radius={9} tone="soft"><Text style={[styles.caption, { color: palette.danger }]}>{operationError}</Text></AppCard>}
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat metode pembayaran…</Text></View>
        : data.records.length ? <View style={styles.records}>{data.records.map((record) => <PaymentMethodRecordCard key={record.id} record={record} typeLabel={getTypeLabel(record.type)} busy={data.busyId === record.id} onDetail={() => setDetail(record)} onEdit={() => openEdit(record)} onToggle={() => setSelectedAction({ record, action: 'toggle' })} onDelete={() => setSelectedAction({ record, action: 'delete' })} />)}</View>
          : !data.error && <AppEmptyState icon={{ ios: 'creditcard', android: 'credit_card', web: 'credit_card' }} title="Belum ada metode pembayaran" description={`Belum ada metode pembayaran yang terdaftar untuk ${tenantName}.`} />}
    </ScrollView>

    <AppStickyActionCard style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Kelola metode pembayaran</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>Tambahkan dan atur metode yang tersedia.</Text></View><AppButton size="small" disabled={data.loading || data.saving} onPress={openCreate} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah</Text></View></AppButton></AppStickyActionCard>

    <AppBottomSheet visible={sheetOpen} onClose={closeForm} title={editing ? 'Metode Pembayaran' : 'Metode Pembayaran'} subtitle={`Metode pembayaran ${tenantName}.`} scrollable maxHeight="94%" sheetStyle={styles.formSheet} contentContainerStyle={styles.formBody} stickyFooter={<AppFormActions onCancel={closeForm} onSubmit={() => void save()} cancelDisabled={data.saving} submitDisabled={!draft.name.trim() || !draft.type} submitting={data.saving} />}>
      <PaymentMethodForm draft={draft} onChange={setDraft} options={data.typeOptions} contextName={tenantName} error={operationError} />
    </AppBottomSheet>

    <AppBottomSheet visible={Boolean(detail)} onClose={() => setDetail(null)} title="Detail Metode Pembayaran" subtitle="Informasi metode yang tersimpan pada tenant." scrollable maxHeight="72%">
      {detail && <View style={[styles.detailCard, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
        <DetailRow label="Nama metode" value={detail.name || '—'} />
        <DetailRow label="Tipe" value={getTypeLabel(detail.type) || '—'} />
        <DetailRow label="Scope" value="Tenant" />
        <DetailRow label="Status" value={detail.isActive ? 'Aktif' : 'Nonaktif'} accent={detail.isActive ? palette.success : tokens.textSoft} />
        <DetailRow label="Keterangan" value={detail.description || 'Tidak ada keterangan.'} last />
      </View>}
    </AppBottomSheet>
    <AppConfirmDialog visible={Boolean(selectedAction)} title={confirmTitle} description={confirmDescription} confirmLabel={deleting ? 'Hapus' : active ? 'Nonaktifkan' : 'Aktifkan'} tone={deleting ? 'danger' : 'primary'} icon={deleting ? 'trash' : active ? 'pause' : 'play'} busy={actionBusy} onClose={() => setSelectedAction(null)} onConfirm={() => void confirmAction()} />
  </SafeAreaView>;
}

function DetailRow({ label, value, accent, last = false }: { label: string; value: string; accent?: string; last?: boolean }) { const { tokens } = useTheme(); return <View style={[styles.detailRow, { borderBottomColor: tokens.borderSoft }, last && styles.detailLast]}><Text style={[styles.detailLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.detailValue, { color: accent ?? tokens.foreground }]}>{value}</Text></View>; }

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 17, gap: 9 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, errorCard: { gap: 6 }, errorTitle: { fontSize: 10, fontWeight: '800' }, caption: { fontSize: 8, lineHeight: 13 }, records: { gap: 6 }, loading: { minHeight: 125, alignItems: 'center', justifyContent: 'center', gap: 8 }, sticky: { gap: 6, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyButton: { minHeight: 36, paddingHorizontal: 10, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 3 }, buttonText: { fontSize: 9, fontWeight: '800' }, formSheet: { paddingHorizontal: 14, borderTopLeftRadius: 17, borderTopRightRadius: 17 }, formBody: { paddingTop: 8, paddingBottom: 20 }, formFooter: { flexDirection: 'row', gap: 8, paddingBottom: 8 }, formFooterButton: { flex: 1, minWidth: 0, borderRadius: 7 }, formFooterLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }, formFooterText: { fontSize: 12, fontWeight: '800' }, detailCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, paddingHorizontal: 12 }, detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 12 }, detailLast: { borderBottomWidth: 0 }, detailLabel: { flex: 0.8, fontSize: 9 }, detailValue: { flex: 1.2, fontSize: 9, fontWeight: '700', textAlign: 'right' } });


