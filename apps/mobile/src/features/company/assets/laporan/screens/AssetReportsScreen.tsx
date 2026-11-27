import { Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { AssetsModuleLayout } from '../../shared/components/AssetsModuleLayout';
import { AssetModuleHeading, AssetModuleLoading, AssetModuleNotice } from '../../shared/components/AssetsModuleParts';
import { useAssetsWorkspace } from '../../shared/hooks/useAssetsWorkspace';
import { assetMoney } from '../../shared/utils/assets.utils';

export function AssetReportsScreen() {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const w = useAssetsWorkspace(token);
  const total = w.data.assets.reduce((n, a) => n + Number(a.nilai_perolehan || 0), 0);
  const owned = w.data.assets.filter((a) => a.tipe_aset !== 'sewa').length;
  return <AssetsModuleLayout title="Laporan Aset" subtitle="Rekap nilai dan pergerakan aset." refreshing={w.refreshing} onRefresh={() => void w.reload(true)}>
    {w.loading ? <AssetModuleLoading /> : <>{w.error ? <AssetModuleNotice message={w.error} danger /> : null}<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}><SummaryMetricCard label="Total aset" value={w.data.assets.length} icon="layers" accentColor={palette.primary} /><SummaryMetricCard label="Nilai perolehan" value={total} icon="wallet" accentColor={palette.success} currency compactCurrency /><SummaryMetricCard label="Riwayat mutasi" value={w.data.movements.length} icon="arrow.left.arrow.right" accentColor={palette.info} /><SummaryMetricCard label="Disposal" value={w.data.disposals.length} icon="trash" accentColor={palette.danger} /></View><AssetModuleHeading title="Komposisi aset" detail="Ringkasan data aset perusahaan." /><AppCard padding={12} radius={8}><View style={{ flexDirection: 'row', gap: 8 }}>{[["Aset milik", String(owned)], ["Aset sewa", String(w.data.assets.length - owned)], ["PIC aktif", String(w.data.pics.length)]].map(([label, value]) => <View key={label} style={{ flex: 1, gap: 4 }}><Text style={{ color: tokens.textSoft, fontSize: 8 }}>{label}</Text><Text style={{ color: tokens.foreground, fontSize: 11, fontWeight: '800' }}>{value}</Text></View>)}</View><Text style={{ color: tokens.textSoft, fontSize: 8, marginTop: 12 }}>Nilai aset tercatat: {assetMoney(total)}</Text></AppCard></>}
  </AssetsModuleLayout>;
}
