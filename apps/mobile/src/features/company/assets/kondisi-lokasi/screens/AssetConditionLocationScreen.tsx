import { useState } from 'react';
import { View } from 'react-native';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { AssetRecordCard } from '../../shared/components/AssetRecordCard';
import { AssetsModuleLayout } from '../../shared/components/AssetsModuleLayout';
import { AssetModuleStickyAction } from '../../shared/components/AssetModuleStickyAction';
import { AssetModuleHeading, AssetModuleLoading, AssetModuleNotice } from '../../shared/components/AssetsModuleParts';
import { useAssetConditionLocation } from '../hooks/useAssetConditionLocation';
import { updateAssetCondition } from '../services/asset-condition-location.service';
import { filterAssetsByCondition } from '../utils/asset-condition-location.utils';

export function AssetConditionLocationScreen() {
  const { token } = useAuth(); const { palette } = useTheme(); const w = useAssetConditionLocation(token);
  const [open, setOpen] = useState(false); const [assetId, setAssetId] = useState(''); const [condition, setCondition] = useState(''); const [location, setLocation] = useState(''); const [filter, setFilter] = useState('semua');
  const options = w.data.assets.map((a) => ({ value: String(a.id), label: String(a.nama_aset || a.name || 'Aset') }));
  const rows = filterAssetsByCondition(w.assets, filter);
  const submit = async () => { const row = w.assets.find((a) => String(a.id) === assetId); if (!token || !row || !condition || !location) return; w.setSaving(true); w.setError(''); try { await updateAssetCondition(token, row, { assetId, kondisiId: condition, locationId: location }); setOpen(false); await w.reload(true); } catch (e) { w.setError(e instanceof Error ? e.message : 'Kondisi aset gagal diperbarui.'); } finally { w.setSaving(false); } };
  return <AssetsModuleLayout title="Kondisi & Lokasi" subtitle="Pantau kondisi dan penempatan aset." refreshing={w.refreshing} onRefresh={() => void w.reload(true)} stickyFooter={<AssetModuleStickyAction icon={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }} title="Kondisi & lokasi aset" description="Perbarui kondisi dan penempatan aset" buttonLabel="Perbarui" buttonIcon={{ ios: 'checkmark', android: 'check', web: 'check' }} onPress={() => setOpen(true)} />}>
    {w.loading ? <AssetModuleLoading /> : <>{w.error ? <AssetModuleNotice message={w.error} danger /> : null}<View style={{ flexDirection: 'row', gap: 7 }}><SummaryMetricCard label="Total aset" value={w.data.assets.length} icon="layers" accentColor={palette.primary} /><SummaryMetricCard label="Perlu perhatian" value={w.data.assets.filter((a) => /rusak|perlu/i.test(String(a.kondisi?.name || a.condition?.name || ''))).length} icon="exclamationmark.triangle" accentColor={palette.warning} /></View><AppFilterTabs accessibilityLabel="Filter kondisi aset" options={[{ value: 'semua', label: 'Semua' }, ...w.data.conditions.map((c) => ({ value: String(c.id), label: String(c.name || c.nama || 'Kondisi') }))]} value={filter} onValueChange={setFilter} scrollable /><AssetModuleHeading title="Aset dan penempatan" detail={`${rows.length} aset`} />{rows.length ? <View style={{ gap: 7 }}>{rows.map((row) => <AssetRecordCard key={String(row.id)} row={row} kind="asset" onEdit={() => { setAssetId(String(row.id)); setCondition(String(row.kondisi_id || row.kondisi?.id || '')); setLocation(String(row.location_id || row.location?.id || '')); setOpen(true); }} />)}</View> : <AppEmptyState title="Belum ada aset" description="Aset terdaftar akan tampil di sini." />}</>}
    <AppBottomSheet visible={open} onClose={() => !w.saving && setOpen(false)} title="Perbarui kondisi & lokasi" subtitle="Pilih aset dan data terbaru" scrollable maxHeight="86%" stickyFooter={<AppFormActions onCancel={() => setOpen(false)} onSubmit={() => void submit()} cancelDisabled={w.saving} submitDisabled={!assetId || !condition || !location} submitting={w.saving} />}><AppSearchableSelect label="Aset" value={assetId} options={options} onValueChange={(id) => { const a = w.data.assets.find((x) => String(x.id) === id); setAssetId(id); setCondition(String(a?.kondisi_id || a?.kondisi?.id || '')); setLocation(String(a?.location_id || a?.location?.id || '')); }} placeholder="Pilih aset" required /><AppSearchableSelect label="Kondisi" value={condition} options={w.data.conditions.map((x) => ({ value: String(x.id), label: String(x.name || x.nama || 'Kondisi') }))} onValueChange={setCondition} placeholder="Pilih kondisi" required /><AppSearchableSelect label="Lokasi" value={location} options={w.data.locations.map((x) => ({ value: String(x.id), label: String(x.name || x.nama || 'Lokasi') }))} onValueChange={setLocation} placeholder="Pilih lokasi" required /></AppBottomSheet>
  </AssetsModuleLayout>;
}
