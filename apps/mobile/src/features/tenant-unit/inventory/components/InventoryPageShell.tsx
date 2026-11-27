//=================================================================================
//apps\mobile\src\features\tenant-unit\inventory\components\InventoryPageShell.tsx
//=================================================================================
import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';

export function InventoryPageShell({ contextUuid, contextName, title, subtitle, back, trailing, children }: { contextUuid: string; contextName: string; title: string; subtitle?: string; back?: boolean; trailing?: ReactNode; children: ReactNode }) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { tokens } = useTheme();
  const backAction = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/inventory` as any);
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: tokens.background }}>
    <AppPageHeader title={title} subtitle={subtitle ?? contextName} onBack={back ? backAction : undefined} trailing={trailing} />
    {children}
    <MarketplaceFooter area="dashboard" isLoggedIn={!!token} user={user} onRefreshUser={() => { void refreshUser(); }} onHomePress={() => router.replace('/products')} onLoginPress={() => router.replace('/login')} onDashboardPress={() => router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any)} onSystemDashboardPress={() => router.replace('/dashboard' as any)} onChatPress={() => router.push('/(buyer)/chat' as any)} onOpenStore={() => router.push('/tenant/open' as any)} onSignOut={() => void signOut()} />
  </SafeAreaView>;
}
