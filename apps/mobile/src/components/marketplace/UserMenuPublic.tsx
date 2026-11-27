//=========================================================
//apps\mobile\src\components\marketplace\UserMenuPublic.tsx
//=========================================================

import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { hasUserRoleInScope, hasUserScope, API_ORIGIN, type AuthUser } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { getIdentityRedirect } from '@/lib/auth/identity-readiness';
import { useCompanyWorkspaceAccess } from '@/features/dashboard/hooks/useCompanyWorkspaceAccess';
import { useTheme } from '@/theme';

type UserMenuPublicProps = {
  isLoggedIn: boolean;
  area: 'marketplace' | 'dashboard';
  presentation?: 'footer' | 'header';
  user?: AuthUser | null;
  onRefreshUser: () => void;
  onLoginPress: () => void;
  onHomePress: () => void;
  onDashboardPress: () => void;
  onSystemDashboardPress: () => void;
  onOpenStore: () => void;
  onSignOut: () => void;
};

type MenuColors = { background: string; border: string; active: string; inactive: string; sheet: string; text: string; muted: string; soft: string; danger: string };

const profileOptions = [
  ['Akun Saya', 'Profil dan informasi akun'],
  ['Pesanan Saya', 'Riwayat transaksi marketplace'],
  ['Data Diri', 'Informasi identitas pengguna'],
  ['Alamat & Pembayaran', 'Alamat pengiriman dan metode pembayaran'],
  ['Keamanan Akun', 'Kata sandi dan keamanan'],
  ['Preferensi Aplikasi', 'Pengaturan notifikasi dan tampilan'],
] as const;

export function UserMenuPublic({
  isLoggedIn, area, presentation = 'footer', user, onRefreshUser, onLoginPress, onHomePress, onDashboardPress, onSystemDashboardPress, onOpenStore, onSignOut,
}: UserMenuPublicProps) {
  const { palette, tokens } = useTheme();
  const { token } = useAuth();
  const pathname = usePathname();
  const colors: MenuColors = { background: tokens.card, border: tokens.border, active: palette.primary, inactive: tokens.textSoft, sheet: tokens.card, text: tokens.foreground, muted: tokens.textSoft, soft: tokens.surfaceSoft, danger: palette.danger };
  const [open, setOpen] = useState(false);
  const displayName = user?.nama?.trim() || user?.email?.split('@')[0] || 'Pengguna';
  const avatarUrl = resolveAvatarUrl(user?.avatar_url);
  const isSystemUser = hasUserScope(user, 'system');
  const isCompanyUser = hasUserScope(user, 'company');
  const isTenantUser = hasUserScope(user, 'tenant');
  const isPublicUser = hasUserScope(user, 'public');
  const isBusinessUser = isCompanyUser || isTenantUser;
  const isCompanyStaff = hasUserRoleInScope(user, 'staff', 'company');
  const isEmployeeDashboard = pathname.startsWith('/dashboard/employee');
  const { hasAccess: canOpenCompanyDashboard } = useCompanyWorkspaceAccess(isCompanyUser);
  const canShowCompanyDashboard = isCompanyStaff
    ? isEmployeeDashboard && canOpenCompanyDashboard
    : isCompanyUser && !pathname.startsWith('/dashboard');
  const scopeLabel = isSystemUser ? 'System' : isCompanyUser ? 'Company' : isTenantUser ? 'Tenant' : isPublicUser ? 'Pengguna marketplace' : 'Akun ARUNA';

  const closeAnd = (action: () => void) => {
    setOpen(false);
    action();
  };
  const openBusinessDashboard = async (destination: string) => {
    if (!token) { router.replace('/login'); return; }
    try {
      const redirect = await getIdentityRedirect(token, destination);
      router.push((redirect || destination) as any);
    } catch {
      router.push('/profile/data-diri' as any);
    }
  };
  const comingSoon = (label: string) => {
    Alert.alert(label, `Menu ${label.toLowerCase()} akan tersedia di tahap berikutnya.`);
  };
  const openAccountMenu = () => {
    if (!isLoggedIn) {
      onLoginPress();
      return;
    }
    onRefreshUser();
    setOpen(true);
  };

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={isLoggedIn ? 'Buka menu akun' : 'Masuk'} accessibilityState={{ expanded: open }} onPress={openAccountMenu}
        style={({ pressed }) => [presentation === 'footer' ? [styles.tab, open && { backgroundColor: colors.soft }] : styles.headerTrigger, pressed && styles.pressed]}>
        {isLoggedIn
          ? <UserAvatar uri={avatarUrl} name={displayName} size={presentation === 'footer' ? 24 : 30} colors={colors} />
          : <View style={styles.accountIcon}><View style={[styles.accountHead, { backgroundColor: colors.inactive }]} /><View style={[styles.accountBody, { backgroundColor: colors.inactive }]} /></View>}
        {presentation !== 'footer' && <Text style={[styles.headerLabel, { color: colors.inactive, fontWeight: '500' }]}>{isLoggedIn ? 'Akun' : 'Masuk'}</Text>}
      </Pressable>

      <AppBottomSheet
        visible={open}
        onClose={() => setOpen(false)}
        maxHeight="84%"
        sheetStyle={{ height: '84%' }}
        scrollable
        showCloseButton={false}
        closeLabel="Tutup menu akun"
        header={<View style={[styles.accountHeader, { borderBottomColor: colors.border }]}>
              <UserAvatar uri={avatarUrl} name={displayName} size={48} colors={colors} large />
              <View style={styles.accountDetails}>
                <Text numberOfLines={1} style={[styles.accountName, { color: colors.text }]}>{displayName}</Text>
                {!!user?.email && <Text numberOfLines={1} style={[styles.accountEmail, { color: colors.muted }]}>{user.email}</Text>}
                <View style={styles.statusLine}>
                  <Text style={styles.statusDot}>●</Text>
                  <Text style={[styles.activeStatus, { color: colors.muted }]}>Akun aktif · {scopeLabel}</Text>
                </View>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Tutup" onPress={() => setOpen(false)} hitSlop={10} style={styles.closeButton}>
                <Text style={[styles.closeText, { color: colors.muted }]}>×</Text>
              </Pressable>
            </View>}
      >
              {profileOptions.map(([label, subtitle], index) => (
                <MenuRow key={label} label={label} subtitle={subtitle} marker={['◉', '▤', '▣', '⌖', '◇', '⚙'][index]} colors={colors} onPress={() => closeAnd(() => label === 'Preferensi Aplikasi' ? router.push('/profile/preferences' as any) : comingSoon(label))} />
              ))}
              {canShowCompanyDashboard && <>
                <View style={[styles.separator, { backgroundColor: colors.border }]} />
                <MenuRow label="Dashboard Perusahaan" subtitle="Kelola usaha dan aktivitas bisnis" marker="▦" emphasized colors={colors} onPress={() => closeAnd(() => { void openBusinessDashboard('/dashboard'); })} />
              </>}
              {isTenantUser && !pathname.startsWith('/dashboard') && <>
                <View style={[styles.separator, { backgroundColor: colors.border }]} />
                <MenuRow label="Kelola Toko" subtitle="Kelola usaha dan aktivitas toko" marker="▦" emphasized colors={colors} onPress={() => closeAnd(onDashboardPress)} />
              </>}
              {area === 'marketplace' && isSystemUser && <>
                <View style={[styles.separator, { backgroundColor: colors.border }]} />
                <MenuRow label="System Dashboard" subtitle="Buka pengelolaan platform" marker="▦" emphasized colors={colors} onPress={() => closeAnd(onSystemDashboardPress)} />
              </>}
              {area === 'marketplace' && isPublicUser && !isBusinessUser && !isSystemUser && <>
                <View style={[styles.separator, { backgroundColor: colors.border }]} />
                <MenuRow label="Buka Toko" subtitle="Mulai berjualan di marketplace" marker="▣" emphasized colors={colors} onPress={() => closeAnd(onOpenStore)} />
              </>}
              {isCompanyStaff && !isEmployeeDashboard && <>
                <View style={[styles.separator, { backgroundColor: colors.border }]} />
                <MenuRow label="Dashboard Employee" subtitle="Buka ruang kerja karyawan" marker="◉" colors={colors} onPress={() => closeAnd(() => { void openBusinessDashboard('/dashboard/employee'); })} />
              </>}
              {isBusinessUser && !pathname.startsWith('/products') && <>
                <View style={[styles.separator, { backgroundColor: colors.border }]} />
                <MenuRow label="Ke Marketplace" subtitle="Lanjutkan belanja dan jelajahi produk" marker="⌂" colors={colors} onPress={() => closeAnd(onHomePress)} />
              </>}
              <View style={[styles.separator, { backgroundColor: colors.border }]} />
              <Pressable accessibilityRole="button" onPress={() => closeAnd(onSignOut)} style={({ pressed }) => [styles.logoutRow, pressed && styles.pressed]}>
                <Text style={[styles.rowMarker, { color: colors.danger }]}>↪</Text>
                <View style={styles.rowCopy}><Text style={[styles.rowTitle, { color: colors.danger }]}>Keluar</Text><Text style={[styles.rowSubtitle, { color: colors.muted }]}>Keluar dari akun ini</Text></View>
              </Pressable>
      </AppBottomSheet>
    </>
  );
}

function resolveAvatarUrl(value?: string | null) {
  if (!value) return undefined;
  if (/^data:/i.test(value)) return value;
  if (/^https?:/i.test(value)) {
    try {
      const parsed = new URL(value);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '0.0.0.0') {
        return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
      return value;
    } catch {
      return value;
    }
  }
  return `${API_ORIGIN}/${value.replace(/^\/+/, '')}`;
}

type AvatarProps = { uri?: string; name: string; size: number; large?: boolean; colors: MenuColors };

function UserAvatar({ uri, name, size, large = false, colors }: AvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [uri]);
  const initial = name.trim().charAt(0).toUpperCase() || 'U';
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: large ? 14 : size / 2, backgroundColor: colors.soft, borderColor: colors.border, marginRight: large ? 12 : 0 }]}>
      {uri && !imageFailed
        ? <Image source={{ uri }} resizeMode="cover" onError={() => setImageFailed(true)} style={styles.avatarImage} />
        : <Text style={[styles.avatarText, { color: colors.active, fontSize: large ? 20 : 12 }]}>{initial}</Text>}
    </View>
  );
}

type MenuRowProps = { label: string; subtitle: string; marker: string; emphasized?: boolean; colors: MenuColors; onPress: () => void };

function MenuRow({ label, subtitle, marker, emphasized = false, colors, onPress }: MenuRowProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
      <Text style={[styles.rowMarker, { color: emphasized ? colors.active : colors.muted }]}>{marker}</Text>
      <View style={styles.rowCopy}>
        <Text style={[styles.rowTitle, { color: emphasized ? colors.active : colors.text }]}>{label}</Text>
        <Text style={[styles.rowSubtitle, { color: colors.muted }]}>{subtitle}</Text>
      </View>
      <Text style={[styles.chevron, { color: colors.muted }]}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: { flex: 1, minWidth: 0, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  headerTrigger: { minWidth: 56, height: 42, alignItems: 'center', justifyContent: 'center', gap: 1, paddingHorizontal: 4 },
  headerLabel: { fontSize: 10, lineHeight: 12 },
  accountIcon: { width: 25, height: 25, alignItems: 'center', justifyContent: 'center', gap: 2 },
  accountHead: { width: 8, height: 8, borderRadius: 4 },
  accountBody: { width: 16, height: 8, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  accountHeader: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 14, marginBottom: 2 },
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { fontWeight: '800' },
  accountDetails: { flex: 1, minWidth: 0 },
  accountName: { fontSize: 15, fontWeight: '700' },
  accountEmail: { fontSize: 12, marginTop: 2 },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  statusDot: { color: '#10A66A', fontSize: 8 },
  activeStatus: { fontSize: 10 },
  closeButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 28, lineHeight: 30, fontWeight: '300' },
  menuRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingVertical: 7, gap: 12 },
  logoutRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingVertical: 7, gap: 12 },
  rowMarker: { width: 22, textAlign: 'center', fontSize: 19, fontWeight: '600' },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 13, fontWeight: '600' },
  rowSubtitle: { fontSize: 11, marginTop: 2 },
  chevron: { fontSize: 22 },
  separator: { height: StyleSheet.hairlineWidth, marginVertical: 5 },
  pressed: { opacity: 0.64 },
});
