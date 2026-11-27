import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { AssetsModuleLayout } from '../shared/components/AssetsModuleLayout';
import { AssetModuleHeading, AssetModuleLoading, AssetModuleNotice } from '../shared/components/AssetsModuleParts';
import { useAssetsWorkspace } from '../shared/hooks/useAssetsWorkspace';
import { assetMoney, assetName } from '../shared/utils/assets.utils';
import type { AssetsSection } from '../shared/types/assets.types';

type Shortcut = {
  id: Exclude<AssetsSection, 'overview'>;
  title: string;
  subtitle: string;
  icon: ComponentProps<typeof SymbolView>['name'];
};

const SHORTCUTS = [
  { id: 'registration', title: 'Registrasi Aset', subtitle: 'Daftar dan kelola aset', icon: { ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' } },
  { id: 'pic-asset', title: 'PIC Aset', subtitle: 'Penanggung jawab aset', icon: { ios: 'person.crop.rectangle.stack', android: 'badge', web: 'badge' } },
  { id: 'kondisi-lokasi', title: 'Kondisi & Lokasi', subtitle: 'Kondisi dan penempatan', icon: { ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' } },
  { id: 'mutasi-asset', title: 'Mutasi Aset', subtitle: 'Perpindahan lokasi atau PIC', icon: { ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' } },
  { id: 'perawatan', title: 'Perawatan', subtitle: 'Jadwal dan histori perawatan', icon: { ios: 'wrench.and.screwdriver', android: 'build', web: 'build' } },
  { id: 'disposal', title: 'Disposal', subtitle: 'Pengajuan pelepasan aset', icon: { ios: 'xmark.bin', android: 'delete_outline', web: 'delete_outline' } },
  { id: 'laporan', title: 'Laporan', subtitle: 'Ringkasan data aset', icon: { ios: 'chart.bar.doc.horizontal', android: 'bar_chart', web: 'bar_chart' } },
  { id: 'pengaturan', title: 'Pengaturan', subtitle: 'Referensi aset perusahaan', icon: { ios: 'slider.horizontal.3', android: 'tune', web: 'tune' } },
] satisfies Shortcut[];

export function AssetsDashboardScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useAssetsWorkspace(token);
  const totalValue = workspace.data.assets.reduce(
    (sum, asset) => sum + Number(asset.nilai_perolehan || 0),
    0,
  );

  const recent = [
    ...workspace.data.movements.slice(0, 2).map((item) => ({
      title: String(item.asset?.nama_aset || item.asset_name || 'Mutasi aset'),
      label: 'Mutasi',
    })),
    ...workspace.data.disposals.slice(0, 2).map((item) => ({
      title: String(item.asset?.nama_aset || item.asset_id || 'Disposal aset'),
      label: 'Disposal',
    })),
    ...workspace.data.assets.slice(0, 2).map((item) => ({
      title: assetName(item),
      label: 'Aset terdaftar',
    })),
  ].slice(0, 5);

  return (
    <AssetsModuleLayout
      title="Aset & Fasilitas"
      subtitle="Ringkasan aset dan fasilitas perusahaan."
      refreshing={workspace.refreshing}
      onRefresh={() => void workspace.reload(true)}
      backTo="/dashboard"
    >
      {workspace.loading ? (
        <AssetModuleLoading />
      ) : (
        <>
          {workspace.error ? (
            <AssetModuleNotice message={workspace.error} danger />
          ) : null}

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            <SummaryMetricCard
              label="Total aset"
              value={workspace.data.assets.length}
              icon="layers"
              accentColor={palette.primary}
            />
            <SummaryMetricCard
              label="Mutasi"
              value={workspace.data.movements.length}
              icon="arrow.left.arrow.right"
              accentColor={palette.info}
            />
            <SummaryMetricCard
              label="Disposal"
              value={workspace.data.disposals.length}
              icon="xmark.circle"
              accentColor={palette.danger}
            />
            <SummaryMetricCard
              label="Nilai aset"
              value={totalValue}
              icon="wallet"
              accentColor={palette.success}
              currency
              compactCurrency
            />
          </View>

          <AssetModuleHeading
            title="Aktivitas terbaru"
            detail="Perubahan terakhir pada aset perusahaan."
          />
          {recent.length ? (
            <View style={{ gap: 7 }}>
              {recent.map((item, index) => (
                <AppCard key={`${item.label}-${index}`} padding={10} radius={8}>
                  <Text
                    style={{ color: tokens.foreground, fontSize: 10, fontWeight: '800' }}
                  >
                    {item.title}
                  </Text>
                  <Text style={{ color: tokens.textSoft, fontSize: 8, marginTop: 3 }}>
                    {item.label}
                  </Text>
                </AppCard>
              ))}
            </View>
          ) : (
            <AppEmptyState
              title="Belum ada aktivitas"
              description="Aktivitas registrasi dan mutasi aset akan muncul di sini."
            />
          )}

          <AssetModuleHeading
            title="Kelola aset"
            detail="Pilih modul yang ingin dibuka."
          />
          <View style={{ gap: 7 }}>
            {SHORTCUTS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push(`/dashboard/company/assets/${item.id}` as any)}
              >
                <AppCard
                  padding={10}
                  radius={8}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 9,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: tokens.primarySoft,
                    }}
                  >
                    <SymbolView name={item.icon} size={16} tintColor={palette.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{ color: tokens.foreground, fontSize: 10, fontWeight: '800' }}
                    >
                      {item.title}
                    </Text>
                    <Text style={{ color: tokens.textSoft, fontSize: 8, marginTop: 2 }}>
                      {item.subtitle}
                    </Text>
                  </View>
                  <SymbolView
                    name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                    size={14}
                    tintColor={tokens.textSoft}
                  />
                </AppCard>
              </Pressable>
            ))}
          </View>

          <Text style={{ color: tokens.textSoft, fontSize: 8 }}>
            Nilai tercatat {assetMoney(totalValue)}
          </Text>
        </>
      )}
    </AssetsModuleLayout>
  );
}
