//===============================================================================================
//apps\mobile\src\features\tenant-unit\configuration\cash-accounts\screens\CashAccountsScreen.tsx
//===============================================================================================
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import * as ImagePicker from 'expo-image-picker';
import type { ImagePickerAsset } from 'expo-image-picker';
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
import { CashAccountForm } from '../components/CashAccountForm';
import { CashAccountRecordCard } from '../components/CashAccountRecordCard';
import { useCashAccounts } from '../hooks/useCashAccounts';
import type { CashAccountAction, CashAccountDraft, CashAccountRecord } from '../types/cash-account.types';
import { cashAccountDraftFromRecord, EMPTY_CASH_ACCOUNT } from '../utils/cash-account.utils';
import { resolveCashAccountLogo } from '../services/cash-account.service';

type Props = { contextUuid: string; contextName: string };
const MAX_LOGO_SIZE = 5 * 1024 * 1024;

export function CashAccountsScreen({ contextUuid, contextName }: Props) {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useCashAccounts(token, contextUuid);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<CashAccountDraft>(EMPTY_CASH_ACCOUNT);
  const [editingRecord, setEditingRecord] = useState<CashAccountRecord | null>(null);
  const [selectedAction, setSelectedAction] = useState<{ record: CashAccountRecord; action: CashAccountAction } | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [operationError, setOperationError] = useState('');
  const [logoPreviewOverride, setLogoPreviewOverride] = useState<string | null>(null);

  const back = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/unit-konfigurasi` as any);
  const openCreate = () => { setOperationError(''); setDraft({ ...EMPTY_CASH_ACCOUNT }); setEditingRecord(null); setLogoPreviewOverride(null); setSheetOpen(true); };
  const openEdit = (record: CashAccountRecord) => { setOperationError(''); setDraft(cashAccountDraftFromRecord(record)); setEditingRecord(record); setLogoPreviewOverride(null); setSheetOpen(true); };
  const closeForm = () => { if (data.saving || data.uploadingLogo) return; setSheetOpen(false); setEditingRecord(null); setLogoPreviewOverride(null); };
  const updateField = <K extends keyof CashAccountDraft>(field: K, value: CashAccountDraft[K]) => setDraft((current) => ({ ...current, [field]: value }));

  const uploadLogo = async (asset: ImagePickerAsset) => {
    if (asset.fileSize != null && asset.fileSize > MAX_LOGO_SIZE) {
      setOperationError('Ukuran logo maksimal 5 MB.');
      return;
    }
    setOperationError('');
    setLogoPreviewOverride(asset.uri);
    try {
      const url = await data.uploadLogo({ uri: asset.uri, name: asset.fileName || `cash-account-${Date.now()}.jpg`, mimeType: asset.mimeType });
      setDraft((current) => ({ ...current, bankLogo: url }));
      setLogoPreviewOverride(null);
    } catch (cause) {
      setLogoPreviewOverride(null);
      setOperationError(cause instanceof Error ? cause.message : 'Logo gagal diunggah.');
    }
  };

  const chooseLogo = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { Alert.alert('Izin foto diperlukan', 'Izinkan akses galeri untuk memilih logo akun.'); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
      if (!result.canceled && result.assets[0]) await uploadLogo(result.assets[0]);
    } catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Galeri tidak dapat dibuka.'); }
  };

  const captureLogo = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) { Alert.alert('Izin kamera diperlukan', 'Izinkan akses kamera untuk mengambil logo akun.'); return; }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
      if (!result.canceled && result.assets[0]) await uploadLogo(result.assets[0]);
    } catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Kamera tidak dapat dibuka.'); }
  };

  const save = async () => {
    setOperationError('');
    try { await data.save(draft, editingRecord); setSheetOpen(false); setEditingRecord(null); setLogoPreviewOverride(null); }
    catch (cause) { setOperationError(cause instanceof Error ? cause.message : 'Akun kas gagal disimpan.'); }
  };

  const confirmAction = async () => {
    if (!selectedAction) return;
    setActionBusy(true);
    try {
      if (selectedAction.action === 'delete') await data.remove(selectedAction.record);
      else await data.toggle(selectedAction.record);
      setSelectedAction(null);
    } catch (cause) {
      setOperationError(cause instanceof Error ? cause.message : 'Aksi akun gagal diproses.');
      setSelectedAction(null);
    } finally { setActionBusy(false); }
  };

  const activeCount = data.accounts.filter((account) => account.isActive).length;
  const confirmDelete = selectedAction?.action === 'delete';
  const selectedRecord = selectedAction?.record;
  const logoUri = logoPreviewOverride || resolveCashAccountLogo(draft.bankLogo);

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Akun Kas & Bank" subtitle={<Text style={{ color: tokens.foreground, fontWeight: '800' }}>{contextName.trim() || 'Tenant'}</Text>} onBack={back} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang akun kas" onPress={() => void data.reload(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload(true)} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {!!data.error && <AppCard padding={11} radius={8} tone="soft" style={styles.errorCard}><Text style={[styles.errorTitle, { color: palette.danger }]}>Akun kas belum dapat dimuat</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>}
      {!!operationError && !sheetOpen && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.caption, { color: palette.danger }]}>{operationError}</Text></AppCard>}
      <View style={styles.listHeading}>
        <View style={[styles.listIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'creditcard', android: 'account_balance_wallet', web: 'account_balance_wallet' }} size={16} tintColor={palette.primary} /></View>
        <View style={styles.listCopy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>{`Daftar Akun Kas ${contextName.trim() || 'Tenant'}`}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Kas, rekening bank, dan E-Wallet untuk transaksi.</Text></View>
        <Text style={[styles.count, { color: tokens.textSoft }]}>{data.accounts.length} akun · {activeCount} aktif</Text>
      </View>
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat akun kas…</Text></View>
        : data.accounts.length ? <View style={styles.records}>{data.accounts.map((record) => <CashAccountRecordCard key={record.id} record={record} busy={data.busyId === record.id} onEdit={() => openEdit(record)} onToggle={() => setSelectedAction({ record, action: 'toggle' })} onDelete={() => setSelectedAction({ record, action: 'delete' })} />)}</View>
          : !data.error && <AppEmptyState icon={{ ios: 'creditcard', android: 'account_balance_wallet', web: 'account_balance_wallet' }} title="Belum ada akun kas" description={`Belum ada akun kas, bank, atau E-Wallet yang terdaftar untuk ${contextName.trim() || 'tenant'} ini.`} />}
    </ScrollView>

    <AppStickyActionCard style={styles.sticky}>
      <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Kelola akun kas & rekening</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>Tambahkan akun kas, bank, atau E-Wallet.</Text></View>
      <AppButton size="small" disabled={data.loading} onPress={openCreate} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah Akun</Text></View></AppButton>
    </AppStickyActionCard>

    <AppBottomSheet visible={sheetOpen} onClose={closeForm} title={editingRecord ? 'Ubah Akun Kas' : 'Tambah Akun Kas'} subtitle={`Akun kas dan rekening ${contextName.trim() || 'Tenant'}.`} scrollable maxHeight="94%" sheetStyle={styles.formSheet} contentContainerStyle={styles.formBody} stickyFooter={<AppFormActions onCancel={closeForm} onSubmit={() => void save()} cancelDisabled={data.saving || data.uploadingLogo} submitDisabled={!draft.accountName.trim() || data.uploadingLogo} submitting={data.saving} />}>
      <CashAccountForm draft={draft} onChange={updateField} logoUri={logoUri} uploadingLogo={data.uploadingLogo} onPickLogo={() => void chooseLogo()} onCaptureLogo={() => void captureLogo()} onRemoveLogo={() => updateField('bankLogo', null)} />
      {!!operationError && <Text style={[styles.caption, styles.formError, { color: palette.danger }]}>{operationError}</Text>}
    </AppBottomSheet>

    <AppConfirmDialog visible={!!selectedAction} title={confirmDelete ? 'Hapus Akun?' : selectedRecord?.isActive ? 'Nonaktifkan Akun?' : 'Aktifkan Akun?'} description={confirmDelete ? `Akun “${selectedRecord?.accountName ?? ''}” akan dihapus dan tidak dapat dikembalikan.` : selectedRecord?.isActive ? `Akun “${selectedRecord?.accountName ?? ''}” tidak dapat digunakan untuk transaksi aktif.` : `Akun “${selectedRecord?.accountName ?? ''}” akan tersedia kembali untuk transaksi.`} confirmLabel={confirmDelete ? 'Hapus' : selectedRecord?.isActive ? 'Nonaktifkan' : 'Aktifkan'} tone={confirmDelete ? 'danger' : 'primary'} icon={confirmDelete ? 'trash' : selectedRecord?.isActive ? 'pause' : 'play'} busy={actionBusy} onClose={() => { if (!actionBusy) setSelectedAction(null); }} onConfirm={() => void confirmAction()} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 16, gap: 10 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, errorCard: { gap: 6 }, errorTitle: { fontSize: 10, fontWeight: '800' }, caption: { fontSize: 8, lineHeight: 13 }, listHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }, listIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, listCopy: { flex: 1, minWidth: 0, gap: 2 }, listTitle: { fontSize: 12, fontWeight: '900' }, count: { maxWidth: 84, fontSize: 7, fontWeight: '700', textAlign: 'right' }, records: { gap: 6 }, loading: { minHeight: 125, alignItems: 'center', justifyContent: 'center', gap: 8 }, sticky: { gap: 6, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyButton: { minHeight: 36, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 3 }, buttonText: { fontSize: 9, fontWeight: '800' }, formSheet: { paddingHorizontal: 14, borderTopLeftRadius: 17, borderTopRightRadius: 17 }, formBody: { paddingTop: 8, paddingBottom: 20 }, formFooter: { flexDirection: 'row', gap: 8, paddingBottom: 8 }, formFooterButton: { flex: 1, minWidth: 0, borderRadius: 7 }, formFooterLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }, formFooterText: { fontSize: 12, fontWeight: '800' }, formError: { paddingBottom: 6 } });


