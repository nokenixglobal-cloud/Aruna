//=======================================================================================
//
//=======================================================================================
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { useTenantIdentity } from '../hooks/useTenantIdentity';
import { TenantIdentityForm } from '../components/TenantIdentityForm';
import { TenantIdentityOverview } from '../components/TenantIdentityOverview';

type Props = { contextUuid: string };

export function TenantIdentityScreen({ contextUuid }: Props) {
  const { token, user, refreshUser } = useAuth();
  const { palette, tokens } = useTheme();
  const insets = useSafeAreaInsets();
  const [editing, setEditing] = useState(false);
  const tenantId = useMemo(() => String(user?.tenant_id ?? user?.tenantId ?? '').trim(), [user?.tenant_id, user?.tenantId]);
  const data = useTenantIdentity(token, tenantId, { email: user?.email, phone: user?.no_hp || user?.phone });

  if (!token || !user) return <Redirect href="/login" />;
  if (!tenantId || contextUuid !== tenantId) return <Redirect href="/products" />;

  const back = () => {
    const dashboard = `/dashboard/${encodeURIComponent(tenantId)}` as any;
    if (router.canGoBack()) router.back();
    else router.replace(dashboard);
  };

  const pickLogo = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Izin foto diperlukan', 'Izinkan akses foto agar Anda dapat memilih logo tenant.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.86 });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    const uploaded = await data.saveLogo({ uri: asset.uri, name: asset.fileName || `tenant-logo-${Date.now()}.jpg`, mimeType: asset.mimeType });
    if (uploaded) await refreshUser().catch(() => undefined);
  }, [data.saveLogo, refreshUser]);

  const save = async () => {
    const saved = await data.save();
    if (saved) { setEditing(false); await refreshUser().catch(() => undefined); }
  };
  const cancel = () => { data.reset(); setEditing(false); };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]} edges={['top', 'left', 'right']}>
    <AppPageHeader title="Identitas Tenant" subtitle="Profil usaha dan alamat pickup" onBack={back} backAccessibilityLabel="Kembali ke dashboard tenant" trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang identitas tenant" accessibilityState={{ disabled: data.loading || data.refreshing }} disabled={data.loading || data.refreshing} onPress={() => void data.reload(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload(true)} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {data.loading && !data.data ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.stateText, { color: tokens.textSoft }]}>Memuat identitas tenant…</Text></View>
        : data.error && !data.data ? <AppCard padding={14} radius={9} style={styles.errorCard}><AppEmptyState icon={{ ios: 'building.2', android: 'business', web: 'business' }} title="Identitas tenant belum tersedia" description={data.error} /><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>
          : data.data && data.form ? <>
            {!!data.error && <AppCard padding={10} radius={8} tone="soft"><Text accessibilityRole="alert" style={[styles.errorText, { color: palette.danger }]}>{data.error}</Text></AppCard>}
            {!!data.notice && <AppCard padding={10} radius={8} tone="soft"><Text accessibilityRole="text" style={[styles.noticeText, { color: palette.success }]}>{data.notice}</Text></AppCard>}
            {!editing ? <TenantIdentityOverview profile={data.data} /> : <>
              <View style={styles.editIntro}>
                <View style={[styles.editIntroIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'storefront.fill', android: 'storefront', web: 'storefront' }} size={18} tintColor={palette.primary} /></View>
                <View style={styles.editIntroCopy}><Text style={[styles.sectionTitle, { color: palette.primary }]}>Perbarui profil tenant</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Periksa informasi usaha dan alamat pickup Anda.</Text></View>
              </View>
              <TenantIdentityForm value={data.form} onChange={data.setField} regions={data.regions} loadingRegions={data.loadingRegions} uploading={data.uploading} onPickLogo={() => void pickLogo()} />
            </>}
          </>
          : null}
    </ScrollView>
    {data.data && data.form && <AppStickyActionCard dockStyle={{ paddingBottom: Math.max(insets.bottom, 5) }} style={styles.sticky}>
      <View style={styles.stickyCopy}><Text numberOfLines={1} style={[styles.stickyTitle, { color: tokens.foreground }]}>{editing ? 'Simpan identitas tenant' : 'Identitas tenant'}</Text><Text numberOfLines={1} style={[styles.stickyCaption, { color: tokens.textSoft }]}>{editing ? 'Perubahan diterapkan setelah disimpan.' : 'Kelola profil usaha dan alamat pickup.'}</Text></View>
      {editing ? <AppFormActions onCancel={cancel} onSubmit={() => void save()} cancelDisabled={data.saving || data.uploading} submitDisabled={data.uploading} submitting={data.saving} style={styles.actionRow} />
        : <AppButton title="Ubah Identitas" size="small" onPress={() => { data.reset(); setEditing(true); }} style={styles.editButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'pencil', android: 'edit', web: 'edit' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Ubah Identitas</Text></View></AppButton>}
    </AppStickyActionCard>}
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 14, gap: 12 }, loading: { flex: 1, minHeight: 210, alignItems: 'center', justifyContent: 'center', gap: 9 }, stateText: { fontSize: 10 }, errorCard: { alignItems: 'center', gap: 6 }, errorText: { fontSize: 9, lineHeight: 13 }, noticeText: { fontSize: 9, lineHeight: 13, fontWeight: '700' }, editIntro: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 2 }, editIntroIcon: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderRadius: 10 }, editIntroCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 13, fontWeight: '900' }, sectionCaption: { fontSize: 9, lineHeight: 13 }, sticky: { gap: 8, paddingHorizontal: 7 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyCaption: { fontSize: 7, lineHeight: 10 }, actionRow: { paddingTop: 4 }, editButton: { minHeight: 37, paddingHorizontal: 9 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 5 }, buttonText: { fontSize: 9, fontWeight: '800' } });
