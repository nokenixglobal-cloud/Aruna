//=============================================================================================
//apps\mobile\src\features\company\finance\settings\shared\components\FinanceSettingsLayout.tsx
//=============================================================================================
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export function FinanceSettingsLayout({ title, subtitle, children, onRefresh, refreshing, backToHome = false, stickyFooter }: { title: string; subtitle: string; children: ReactNode; onRefresh?: () => void; refreshing?: boolean; backToHome?: boolean; stickyFooter?: ReactNode }) {
  const { token, user } = useAuth();
  const { tokens, palette } = useTheme();
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title={title} subtitle={subtitle} onBack={() => router.replace((backToHome ? '/dashboard/company/keuangan/pengaturan' : '/dashboard/company/keuangan') as any)} backAccessibilityLabel={backToHome ? 'Kembali ke Pengaturan Keuangan' : 'Kembali ke Keuangan'} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={onRefresh ? <RefreshControl refreshing={Boolean(refreshing)} onRefresh={onRefresh} tintColor={palette.primary} colors={[palette.primary]} /> : undefined}>{children}</ScrollView>
    {stickyFooter}
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { paddingHorizontal: 12, paddingTop: 11, paddingBottom: 24, gap: 9 } });
