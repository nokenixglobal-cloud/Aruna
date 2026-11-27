import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { AssetRecordCard } from '../../shared/components/AssetRecordCard';
import { AssetsModuleLayout } from '../../shared/components/AssetsModuleLayout';
import { AssetModuleStickyAction } from '../../shared/components/AssetModuleStickyAction';
import { AssetModuleHeading, AssetModuleLoading, AssetModuleNotice } from '../../shared/components/AssetsModuleParts';
import { useAssetRegistration } from '../hooks/useAssetRegistration';
import { removeAssetRegistration, saveAssetRegistration } from '../services/asset-registration.service';
import { EMPTY_ASSET_REGISTRATION, type AssetRegistrationForm } from '../types/asset-registration.types';
import { toAssetRegistrationForm } from '../utils/asset-registration.utils';
import { AssetRegistrationForm as RegistrationFields } from '../components/AssetRegistrationForm';
import { assetMoney, assetName } from '../../shared/utils/assets.utils';

export function AssetRegistrationScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useAssetRegistration(token);
  const [formOpen, setFormOpen] = useState(false);
  const [current, setCurrent] = useState<any>(null);
  const [detail, setDetail] = useState<any>(null);
  const [form, setForm] = useState<AssetRegistrationForm>(EMPTY_ASSET_REGISTRATION);
  const totalValue = workspace.assets.reduce((sum, row) => sum + Number(row.nilai_perolehan || 0), 0);

  const openCreate = () => { setCurrent(null); setForm(EMPTY_ASSET_REGISTRATION); workspace.setError(''); setFormOpen(true); };
  const openEdit = (row: any) => { setCurrent(row); setForm(toAssetRegistrationForm(row)); workspace.setError(''); setFormOpen(true); };
  const submit = async () => {
    if (!token || !form.nama_aset.trim() || !form.kategori_id || (form.tipe_aset === 'milik' ? !form.tanggal_perolehan : !form.tanggal_mulai_sewa || !form.tanggal_akhir_sewa)) return;
    workspace.setSaving(true);
    try { await saveAssetRegistration(token, form, current?.id); setFormOpen(false); await workspace.reload(true); }
    catch (cause) { workspace.setError(cause instanceof Error ? cause.message : 'Data aset gagal disimpan.'); }
    finally { workspace.setSaving(false); }
  };
  const deleteRow = (row: any) => Alert.alert('Hapus aset?', `${assetName(row)} akan dihapus dari daftar.`, [{ text: 'Batal', style: 'cancel' }, { text: 'Hapus', style: 'destructive', onPress: () => { void removeAssetRegistration(token || '', String(row.id)).then(() => workspace.reload(true)).catch((cause) => workspace.setError(cause instanceof Error ? cause.message : 'Aset gagal dihapus.')); } }]);

  return <AssetsModuleLayout
    title="Registrasi Aset"
    subtitle="Daftarkan dan kelola aset perusahaan."
    refreshing={workspace.refreshing}
    onRefresh={() => void workspace.reload(true)}
    stickyFooter={
      <AssetModuleStickyAction
        icon={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }}
        title="Tambah aset perusahaan"
        description={`${workspace.assets.length} aset · nilai ${assetMoney(totalValue)}`}
        buttonLabel="Aset"
        onPress={openCreate}
      />
    }
  >
    {workspace.loading ? <AssetModuleLoading /> : <>
      {workspace.error ? <AssetModuleNotice message={workspace.error} danger /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}><SummaryMetricCard label="Jumlah aset" value={workspace.assets.length} icon="layers" accentColor={palette.primary} /><SummaryMetricCard label="Nilai aset" value={totalValue} icon="wallet" accentColor={palette.success} currency compactCurrency /></View>
      <AssetModuleHeading title="Daftar aset" detail="Pilih aksi untuk melihat, mengubah, atau menghapus aset." />
      {workspace.assets.length ? <View style={{ gap: 7 }}>{workspace.assets.map((row) => <AssetRecordCard key={String(row.id)} row={row} kind="asset" onDetail={() => setDetail(row)} onEdit={() => openEdit(row)} onDelete={() => deleteRow(row)} />)}</View> : <AppEmptyState title="Belum ada aset" description="Tambahkan aset pertama untuk mulai mengelola inventaris perusahaan." />}
    </>}
    <AppBottomSheet visible={formOpen} onClose={() => { if (!workspace.saving) setFormOpen(false); }} title={current ? 'Ubah aset' : 'Registrasi aset'} subtitle="Informasi aset perusahaan" scrollable maxHeight="90%" stickyFooter={<AppFormActions onCancel={() => setFormOpen(false)} onSubmit={() => void submit()} cancelDisabled={workspace.saving} submitDisabled={!form.nama_aset.trim() || !form.kategori_id} submitting={workspace.saving} />}>
      {workspace.error ? <AssetModuleNotice message={workspace.error} danger /> : null}<RegistrationFields form={form} data={workspace.data} onChange={setForm} />
    </AppBottomSheet>
    <AppBottomSheet visible={Boolean(detail)} onClose={() => setDetail(null)} title={detail ? assetName(detail) : 'Detail aset'} subtitle="Data registrasi" scrollable maxHeight="82%">
      {detail && <View style={{ gap: 8, paddingVertical: 8 }}><Detail label="Kategori" value={String(detail.kategori?.name || '-')} /><Detail label="Kepemilikan" value={detail.tipe_aset === 'sewa' ? 'Sewa' : 'Milik'} /><Detail label="Lokasi" value={String(detail.location?.name || '-')} /><Detail label="Kondisi" value={String(detail.kondisi?.name || '-')} /><Detail label="Nilai perolehan" value={assetMoney(detail.nilai_perolehan)} /></View>}
    </AppBottomSheet>
  </AssetsModuleLayout>;
}

function Detail({ label, value }: { label: string; value: string }) { const { tokens } = useTheme(); return <AppCard padding={9} radius={7}><Text style={{ color: tokens.textSoft, fontSize: 8 }}>{label}</Text><Text style={{ color: tokens.foreground, fontSize: 10, fontWeight: '700', marginTop: 3 }}>{value}</Text></AppCard>; }
