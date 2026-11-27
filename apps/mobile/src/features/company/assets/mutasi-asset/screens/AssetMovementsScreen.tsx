import { useState } from 'react';
import { View } from 'react-native';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useAuth } from '@/contexts/auth-context';
import { AssetRecordCard } from '../../shared/components/AssetRecordCard';
import { AssetsModuleLayout } from '../../shared/components/AssetsModuleLayout';
import { AssetModuleStickyAction } from '../../shared/components/AssetModuleStickyAction';
import { AssetModuleHeading, AssetModuleLoading, AssetModuleNotice } from '../../shared/components/AssetsModuleParts';
import { useAssetMovements } from '../hooks/useAssetMovements';
import { createAssetMovement } from '../services/asset-movement.service';
import { isAssetMovementValid } from '../utils/asset-movement.utils';
import { assetName } from '../../shared/utils/assets.utils';

export function AssetMovementsScreen() {
  const { token, user } = useAuth(); const w = useAssetMovements(token);
  const [open, setOpen] = useState(false); const [kind, setKind] = useState<'lokasi'|'pic'>('lokasi'); const [asset, setAsset] = useState(''); const [destination, setDestination] = useState(''); const [date, setDate] = useState(new Date().toISOString().slice(0,10)); const [note, setNote] = useState('');
  const submit = async () => { if (!token || !isAssetMovementValid(asset, destination, kind)) return; const selected = w.assets.find((x) => String(x.id) === asset); w.setSaving(true); w.setError(''); try { await createAssetMovement(token, kind, kind === 'lokasi' ? { asset_id:asset, company_id:user?.company_id||user?.company_uuid, location_id:destination, tanggal_mulai:date, keterangan:note.trim()||undefined } : { asset_id:asset, manpower_id:destination, location_id:selected?.location_id||selected?.location?.id, tanggal_penyerahan:date, keterangan:note.trim()||undefined }); setOpen(false); setNote(''); await w.reload(true); } catch(e) { w.setError(e instanceof Error ? e.message : 'Mutasi aset gagal disimpan.'); } finally { w.setSaving(false); } };
  return <AssetsModuleLayout title="Mutasi Aset" subtitle="Riwayat perpindahan aset perusahaan." refreshing={w.refreshing} onRefresh={() => void w.reload(true)} stickyFooter={<AssetModuleStickyAction icon={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }} title="Perpindahan aset" description={`${w.data.movements.length} mutasi tercatat`} buttonLabel="Mutasi" buttonIcon={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }} onPress={() => setOpen(true)} />}>
    {w.loading ? <AssetModuleLoading /> : <>{w.error ? <AssetModuleNotice message={w.error} danger /> : null}<AssetModuleHeading title="Perpindahan aset" detail={`${w.data.movements.length} mutasi tercatat`} />{w.data.movements.length ? <View style={{ gap: 7 }}>{w.data.movements.map((row) => <AssetRecordCard key={String(row.id)} row={row} kind="movement" />)}</View> : <AppEmptyState title="Belum ada mutasi" description="Riwayat perpindahan lokasi atau PIC akan tampil di sini." />}</>}
    <AppBottomSheet visible={open} onClose={() => !w.saving && setOpen(false)} title="Tambah mutasi" subtitle="Perbarui penempatan aset" scrollable maxHeight="90%" stickyFooter={<AppFormActions onCancel={() => setOpen(false)} onSubmit={() => void submit()} cancelDisabled={w.saving} submitDisabled={!asset || !destination} submitting={w.saving} />}><AppSearchableSelect label="Aset" value={asset} options={w.data.assets.map((x) => ({ value: String(x.id), label: assetName(x) }))} onValueChange={(v) => { setAsset(v); setDestination(''); }} placeholder="Pilih aset" required /><AppFilterTabs accessibilityLabel="Jenis mutasi" options={[{ value:'lokasi',label:'Pindah lokasi'},{value:'pic',label:'Pindah PIC'}]} value={kind} onValueChange={(v) => {setKind(v as 'lokasi'|'pic');setDestination('');}} /><AppSearchableSelect label={kind === 'lokasi' ? 'Lokasi tujuan' : 'PIC tujuan'} value={destination} options={kind === 'lokasi' ? w.data.locations.map((x) => ({value:String(x.id),label:String(x.name||x.nama||'Lokasi')})) : w.data.manpower.map((x) => ({value:String(x.id),label:String(x.nama||x.name||x.full_name||'Manpower')}))} onValueChange={setDestination} placeholder={kind === 'lokasi' ? 'Pilih lokasi' : 'Pilih PIC'} required /><AppDatePicker label="Tanggal mutasi" value={date} onChange={setDate} required /><AppTextArea label="Keterangan" value={note} onChangeText={setNote} placeholder="Catatan mutasi (opsional)" minHeight={70} /></AppBottomSheet>
  </AssetsModuleLayout>;
}
