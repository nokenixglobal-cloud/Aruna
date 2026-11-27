//==============================================================================
//apps\mobile\src\features\company\employee\components\EmployeeFeatureLayout.tsx
//==============================================================================
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { useAuth } from '@/contexts/auth-context';
import { hasUserRoleInScope } from '@/lib/api';
import { useTheme } from '@/theme';

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  stickyFooter?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  headerTrailing?: ReactNode;
  showBack?: boolean;
  showMarketplaceFooter?: boolean;
};

export function EmployeeFeatureLayout({ title, subtitle, children, refreshing = false, onRefresh, stickyFooter, contentStyle, headerTrailing, showBack = true, showMarketplaceFooter = false }: Props) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserRoleInScope(user, 'staff', 'company')) return <Redirect href={(user.company_id || user.company_uuid) ? '/dashboard' : '/products'} />;

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader
      title={title}
      subtitle={subtitle}
      onBack={showBack ? () => router.replace('/dashboard/employee' as any) : undefined}
      backAccessibilityLabel="Kembali ke ringkasan Employee"
      trailing={headerTrailing}
    />
    <ScrollView
      contentContainerStyle={[styles.content, contentStyle]}
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} /> : undefined}
      keyboardShouldPersistTaps="handled"
    >{children}</ScrollView>
    {stickyFooter}
    {showMarketplaceFooter && <MarketplaceFooter
      area="dashboard"
      isLoggedIn={Boolean(token)}
      user={user}
      onRefreshUser={() => { void refreshUser(); }}
      onHomePress={() => router.replace('/products')}
      onLoginPress={() => router.replace('/login')}
      onDashboardPress={() => router.replace('/dashboard/employee' as any)}
      onSystemDashboardPress={() => undefined}
      onChatPress={() => router.push('/chat' as any)}
      onOpenStore={() => router.push('/tenant/open' as any)}
      onSignOut={() => void signOut()}
    />}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 13, paddingBottom: 18, gap: 10 },
});
