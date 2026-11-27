import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  backToHome?: boolean;
  backHref?: string;
  backLabel?: string;
  refreshing?: boolean;
  onRefresh?: () => void;
  stickyFooter?: ReactNode;
  trailing?: ReactNode;
};

export function ApprovalModuleLayout({ title, subtitle = 'Approval Center · Company', children, backToHome = false, backHref, backLabel, refreshing = false, onRefresh, stickyFooter, trailing }: Props) {
  const { token, user } = useAuth();
  const { tokens, palette } = useTheme();
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title={title} subtitle={subtitle} onBack={() => router.replace((backHref || (backToHome ? '/dashboard' : '/dashboard/company/approvals-center')) as any)} backAccessibilityLabel={backLabel || (backToHome ? 'Kembali ke dashboard company' : 'Kembali ke Pusat Persetujuan')} trailing={trailing} />
    <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}>
      <ScrollView contentContainerStyle={styles.content} refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} colors={[palette.primary]} /> : undefined} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}>
        {children}
      </ScrollView>
      {stickyFooter}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, keyboard: { flex: 1 }, content: { padding: 12, paddingBottom: 24, gap: 9 } });
