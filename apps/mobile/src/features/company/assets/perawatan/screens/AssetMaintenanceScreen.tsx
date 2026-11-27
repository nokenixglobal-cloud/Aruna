import { View } from 'react-native';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { AssetsModuleLayout } from '../../shared/components/AssetsModuleLayout';
import { AssetModuleLoading, AssetModuleNotice } from '../../shared/components/AssetsModuleParts';
import { useAssetsWorkspace } from '../../shared/hooks/useAssetsWorkspace';

export function AssetMaintenanceScreen() {
  const { token } = useAuth(); const { palette } = useTheme(); const w = useAssetsWorkspace(token);
  const attention = w.data.assets.filter((a) => /rusak|perlu/i.test(String(a.kondisi?.name || a.condition?.name || ''))).length;
  return <AssetsModuleLayout title="Perawatan Aset" subtitle="Pantau jadwal dan histori perawatan aset." refreshing={w.refreshing} onRefresh={() => void w.reload(true)}>
    {w.loading ? <AssetModuleLoading /> : <>{w.error ? <AssetModuleNotice message={w.error} danger /> : null}<View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}><SummaryMetricCard label="Aset terdaftar" value={w.data.assets.length} icon="shippingbox" accentColor={palette.primary}/><SummaryMetricCard label="Perlu perhatian" value={attention} icon="hammer" accentColor={palette.warning}/></View><AppEmptyState icon={{ios:'wrench.and.screwdriver',android:'build',web:'build'}} title="Belum ada jadwal perawatan" description="Daftar jadwal perawatan belum tersedia. Kondisi yang perlu ditindaklanjuti dapat dipantau dari modul Kondisi & Lokasi."/></>}
  </AssetsModuleLayout>;
}
