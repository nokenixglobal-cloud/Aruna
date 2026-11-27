import { useState } from 'react';
import { View } from 'react-native';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useAuth } from '@/contexts/auth-context';
import { AssetRecordCard } from '../../shared/components/AssetRecordCard';
import { AssetsModuleLayout } from '../../shared/components/AssetsModuleLayout';
import { AssetModuleStickyAction } from '../../shared/components/AssetModuleStickyAction';
import { AssetModuleHeading, AssetModuleLoading, AssetModuleNotice } from '../../shared/components/AssetsModuleParts';
import { useAssetPics } from '../hooks/useAssetPics';
import { handoverAssetPic } from '../services/asset-pic.service';
import { isAssetPicHandoverValid } from '../utils/asset-pic.utils';
import { assetName } from '../../shared/utils/assets.utils';

export function AssetPicScreen() {
  const { token } = useAuth(); const w = useAssetPics(token);
  const [open, setOpen] = useState(false); const [asset, setAsset] = useState(''); const [person, setPerson] = useState(''); const [location, setLocation] = useState(''); const [date, setDate] = useState(new Date().toISOString().slice(0,10)); const [note, setNote] = useState('');
  const submit = async () => { if (!token || !isAssetPicHandoverValid(asset, person)) return; w.setSaving(true); w.setError(''); try { await handoverAssetPic(token, { asset_id: asset, manpower_id: person, location_id: location || undefined, tanggal_penyerahan: date, keterangan: note.trim() || undefined }); setOpen(false); await w.reload(true); } catch(e) { w.setError(e instanceof Error ? e.message : 'Serah terima PIC gagal disimpan.'); } finally { w.setSaving(false); } };
  return <AssetsModuleLayout
    title="PIC Aset"
    subtitle="Penanggung jawab dan serah terima aset."
    refreshing={w.refreshing}
    onRefresh={() => void w.reload(true)}
    stickyFooter={
      <AssetModuleStickyAction
        icon={{ ios: 'person.crop.rectangle.stack', android: 'badge', web: 'badge' }}
        title="Serah terima aset"
        description="Tetapkan penanggung jawab aset"
        buttonLabel="Serah Terima"
        buttonIcon={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }}
        onPress={() => setOpen(true)}
      />
    }
  >
    {w.loading ? <AssetModuleLoading /> : <>{w.error ? <AssetModuleNotice message={w.error} danger /> : null}<AssetModuleHeading title="PIC aktif" detail="Aset dan penanggung jawab yang tercatat." />{w.assignments.length ? <View style={{ gap: 7 }}>{w.assignments.map((row) => <AssetRecordCard key={String(row.id)} row={row} kind="pic" />)}</View> : <AppEmptyState title="Belum ada PIC aset" description="Catat serah terima untuk menetapkan penanggung jawab aset." />}</>}
    <AppBottomSheet visible={open} onClose={() => !w.saving && setOpen(false)} title="Serah terima aset" subtitle="Tetapkan penanggung jawab" scrollable maxHeight="90%" stickyFooter={<AppFormActions onCancel={() => setOpen(false)} onSubmit={() => void submit()} cancelDisabled={w.saving} submitDisabled={!asset || !person} submitting={w.saving} submitLabel="Serah terima" />}><AppSearchableSelect label="Aset" value={asset} options={w.data.assets.map((x) => ({value:String(x.id),label:assetName(x)}))} onValueChange={setAsset} placeholder="Pilih aset" required /><AppSearchableSelect label="Penanggung jawab" value={person} options={w.data.manpower.map((x) => ({value:String(x.id),label:String(x.nama||x.name||x.full_name||'Manpower')}))} onValueChange={setPerson} placeholder="Pilih PIC" required /><AppSearchableSelect label="Lokasi" value={location} options={w.data.locations.map((x) => ({value:String(x.id),label:String(x.name||x.nama||'Lokasi')}))} onValueChange={setLocation} placeholder="Pilih lokasi (opsional)" /><AppDatePicker label="Tanggal serah terima" value={date} onChange={setDate} required /><AppTextArea label="Keterangan" value={note} onChangeText={setNote} placeholder="Catatan serah terima (opsional)" minHeight={70} /></AppBottomSheet>
  </AssetsModuleLayout>;
}
