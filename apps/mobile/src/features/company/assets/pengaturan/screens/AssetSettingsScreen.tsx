import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { AppActionMenuButton, type AppActionMenuItem } from '@/components/ui/buttons/AppActionMenuButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { AssetsModuleLayout } from '../../shared/components/AssetsModuleLayout';
import { AssetModuleStickyAction } from '../../shared/components/AssetModuleStickyAction';
import { AssetModuleLoading, AssetModuleNotice } from '../../shared/components/AssetsModuleParts';
import type { AssetRecord } from '../../shared/types/assets.types';
import { useAssetSettings } from '../hooks/useAssetSettings';
import { createAssetReference, removeAssetReference } from '../services/asset-settings.service';
import { isAssetReferenceNameValid } from '../utils/asset-settings.utils';
import type { AssetReferenceKind } from '../types/asset-settings.types';

const TABS: AssetReferenceKind[] = ['kategori','lokasi','kondisi','status'];
export function AssetSettingsScreen() {
  const { token, user } = useAuth(); const { palette, tokens } = useTheme(); const [tab, setTab] = useState<AssetReferenceKind>('kategori'); const w = useAssetSettings(token, tab);
  const [open, setOpen] = useState(false); const [name, setName] = useState(''); const [desc, setDesc] = useState(''); const rows: AssetRecord[] = w.items;
  const submit = async () => { if (!token || !isAssetReferenceNameValid(name)) return; w.setSaving(true); w.setError(''); try { await createAssetReference(token, tab, { company_id:user?.company_id||user?.company_uuid, name:name.trim(), description:desc.trim()||undefined }); setOpen(false); setName(''); setDesc(''); await w.reload(true); } catch(e) { w.setError(e instanceof Error ? e.message : 'Referensi aset gagal disimpan.'); } finally { w.setSaving(false); } };
  const remove = (row: AssetRecord) => Alert.alert(`Hapus ${tab}?`, `${String(row.name||row.nama||tab)} akan dihapus dari referensi.`, [{text:'Batal',style:'cancel'},{text:'Hapus',style:'destructive',onPress:()=>{void removeAssetReference(token||'',tab,String(row.id)).then(()=>w.reload(true)).catch(e=>w.setError(e instanceof Error?e.message:'Referensi gagal dihapus.'));}}]);
  return <AssetsModuleLayout title="Pengaturan Aset" subtitle="Kelola referensi kategori dan penempatan." refreshing={w.refreshing} onRefresh={() => void w.reload(true)} stickyFooter={<AssetModuleStickyAction icon={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }} title={`Referensi ${tab}`} description={`${rows.length} data tersedia`} buttonLabel={`Tambah ${tab}`} onPress={()=>{setName('');setDesc('');setOpen(true);}} />}>
    {w.loading ? <AssetModuleLoading /> : <>{w.error ? <AssetModuleNotice message={w.error} danger /> : null}<View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}><SummaryMetricCard label="Kategori" value={w.data.categories.length} icon="grid" accentColor={palette.primary}/><SummaryMetricCard label="Lokasi" value={w.data.locations.length} icon="mappin" accentColor={palette.info}/><SummaryMetricCard label="Kondisi" value={w.data.conditions.length} icon="shield" accentColor={palette.success}/><SummaryMetricCard label="Status" value={w.data.statuses.length} icon="checkmark.circle" accentColor={palette.warning}/></View><AppFilterTabs accessibilityLabel="Referensi aset" options={TABS.map(x=>({value:x,label:x[0].toUpperCase()+x.slice(1)}))} value={tab} onValueChange={(v)=>setTab(v as AssetReferenceKind)} scrollable />{rows.length?<View style={{gap:7}}>{rows.map((row,i)=>{const title=String(row.name||row.nama||row.label||tab);const actions:AppActionMenuItem[]=[{key:'delete',label:'Hapus referensi',description:`Hapus ${title} dari referensi.`,icon:{ios:'trash',android:'delete_outline',web:'delete_outline'},danger:true,onPress:()=>remove(row)}];return <AppCard key={String(row.id||i)} padding={10} radius={8} style={{flexDirection:'row',alignItems:'center',gap:8}}><View style={{flex:1}}><Text style={{color:tokens.foreground,fontSize:10,fontWeight:'800'}}>{title}</Text><Text style={{color:tokens.textSoft,fontSize:8,marginTop:3}}>{String(row.description||row.keterangan||'Referensi perusahaan')}</Text></View><AppActionMenuButton title={title} items={actions} accessibilityLabel={`Aksi ${title}`} /></AppCard>})}</View>:<AppEmptyState title={`Belum ada ${tab}`} description={`Tambahkan ${tab} agar dapat digunakan pada data aset.`}/>}</>}
    <AppBottomSheet visible={open} onClose={()=>!w.saving&&setOpen(false)} title={`Tambah ${tab}`} subtitle="Referensi aset perusahaan" maxHeight="80%" stickyFooter={<AppFormActions onCancel={()=>setOpen(false)} onSubmit={()=>void submit()} cancelDisabled={w.saving} submitDisabled={!name.trim()} submitting={w.saving}/> }><AppTextInput label={`Nama ${tab}`} value={name} onChangeText={setName} placeholder={`Masukkan nama ${tab}`} required maxLength={150}/><AppTextArea label="Keterangan" value={desc} onChangeText={setDesc} placeholder="Keterangan (opsional)" minHeight={70}/></AppBottomSheet>
  </AssetsModuleLayout>;
}
