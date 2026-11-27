//================================================================
//apps\mobile\src\features\marketplace\MarketplaceFeatureFrame.tsx
//================================================================
import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export function MarketplaceFeatureFrame({ title, symbol, children, showHeader = true, showFooter = true }: PropsWithChildren<{ title: string; symbol: string; showHeader?: boolean; showFooter?: boolean }>) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const goDashboard = () => {
    if (hasUserScope(user, 'company')) router.push('/dashboard');
    else {
      const context = user?.contextUuid || user?.tenant_id || user?.tenantId;
      if (context) router.push(`/dashboard/${String(context)}` as any);
    }
  };
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      {showHeader && <View style={[styles.header, { backgroundColor: tokens.card, borderBottomColor: tokens.border }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Kembali" onPress={() => router.back()} style={styles.back}>
            <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={19} tintColor={palette.primary} />
          </Pressable>
          <View style={[styles.titleIcon, { backgroundColor: tokens.primarySoft }]}>
            <SymbolView name={symbol as any} size={18} tintColor={palette.primary} />
          </View>
          <Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{title}</Text>
        </View>}
      <View style={styles.content}>{children}</View>
      {showFooter && <MarketplaceFooter
        area="marketplace" isLoggedIn={Boolean(token)} user={user} onRefreshUser={() => { void refreshUser(); }}
        onHomePress={() => router.replace('/products')} onLoginPress={() => router.push('/login')}
        onDashboardPress={goDashboard} onSystemDashboardPress={() => router.push('/dashboard')}
        onOpenStore={() => router.push('/tenant/open')} onSignOut={() => void signOut()}
      />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 10 },
  back: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
  titleIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  title: { flex: 1, fontSize: 15, fontWeight: '800' },
  content: { flex: 1, minHeight: 0 },
});
