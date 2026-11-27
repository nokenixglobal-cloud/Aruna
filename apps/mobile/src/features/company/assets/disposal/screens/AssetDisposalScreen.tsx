import { useState } from 'react';
import { View } from 'react-native';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { AssetRecordCard } from '../../shared/components/AssetRecordCard';
import { AssetsModuleLayout } from '../../shared/components/AssetsModuleLayout';
import { AssetModuleStickyAction } from '../../shared/components/AssetModuleStickyAction';
import { AssetModuleHeading, AssetModuleLoading, AssetModuleNotice } from '../../shared/components/AssetsModuleParts';
import { useAssetDisposals } from '../hooks/useAssetDisposals';
import { createAssetDisposal } from '../services/asset-disposal.service';
import { isAssetDisposalValid } from '../utils/asset-disposal.utils';
import { assetName } from '../../shared/utils/assets.utils';

export function AssetDisposalScreen() {
  const { token, user } = useAuth(); const { palette } = useTheme(); const w = useAssetDisposals(token);
  const [open, setOpen] = useState(false); const [assetId, setAssetId] = useState(''); const [date, setDate] = useState(new Date().toISOString().slice(0, 10)); const [reason, setReason] = useState('');
  const options = w.data.assets.map((a) => ({ value: String(a.id), label: assetName(a), description: String(a.kode_aset || '') }));
  const submit = async () => { if (!token || !isAssetDisposalValid(assetId, reason)) return; w.setSaving(true); w.setError(''); try { const asset = w.assets.find((a) => String(a.id) === assetId); await createAssetDisposal(token, { asset_id: assetId, company_id: user?.company_id || user?.company_uuid, tanggal_pengajuan: date, alasan: reason.trim(), nilai_buku: Number(asset?.nilai_perolehan || 0), nilai_sisa: 0 }); setOpen(false); setReason(''); await w.reload(true); } catch (e) { w.setError(e instanceof Error ? e.message : 'Pengajuan disposal gagal disimpan.'); } finally { w.setSaving(false); } };
  return <AssetsModuleLayout title="Disposal" subtitle="Pengajuan pelepasan aset perusahaan." refreshing={w.refreshing} onRefresh={() => void w.reload(true)} stickyFooter={<AssetModuleStickyAction icon={{ ios: 'xmark.bin', android: 'delete_outline', web: 'delete_outline' }} title="Pelepasan aset" description={`${w.data.disposals.length} pengajuan tercatat`} buttonLabel="Ajukan" onPress={() => setOpen(true)} />}>
    {w.loading ? <AssetModuleLoading /> : <>{w.error ? <AssetModuleNotice message={w.error} danger /> : null}<View style={{ flexDirection: 'row', gap: 7 }}><SummaryMetricCard label="Pengajuan" value={w.data.disposals.length} icon="trash" accentColor={palette.primary} /><SummaryMetricCard label="Menunggu" value={w.data.disposals.filter((x) => x.status === 'pending').length} icon="clock" accentColor={palette.warning} /></View><AssetModuleHeading title="Riwayat pengajuan" detail="Status pelepasan aset perusahaan." />{w.data.disposals.length ? <View style={{ gap: 7 }}>{w.data.disposals.map((row) => <AssetRecordCard key={String(row.id)} row={row} kind="disposal" />)}</View> : <AppEmptyState title="Belum ada pengajuan" description="Pengajuan disposal yang dibuat akan tampil di sini." />}</>}
    <AppBottomSheet visible={open} onClose={() => !w.saving && setOpen(false)} title="Ajukan disposal" subtitle="Pilih aset dan jelaskan alasannya" scrollable maxHeight="86%" stickyFooter={<AppFormActions onCancel={() => setOpen(false)} onSubmit={() => void submit()} cancelDisabled={w.saving} submitDisabled={!assetId || !reason.trim()} submitting={w.saving} submitLabel="Ajukan" />}><AppSearchableSelect label="Aset" value={assetId} options={options} onValueChange={setAssetId} placeholder="Pilih aset" required /><AppDatePicker label="Tanggal pengajuan" value={date} onChange={setDate} /><AppTextArea label="Alasan disposal" value={reason} onChangeText={setReason} placeholder="Jelaskan alasan pelepasan aset" required minHeight={90} /></AppBottomSheet>
  </AssetsModuleLayout>;
}
