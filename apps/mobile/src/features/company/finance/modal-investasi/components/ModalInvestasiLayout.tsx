import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export function ModalInvestasiLayout({ title, subtitle, children, onRefresh, refreshing = false, backToHome = false, stickyFooter }: { title: string; subtitle: string; children: ReactNode; onRefresh?: () => void; refreshing?: boolean; backToHome?: boolean; stickyFooter?: ReactNode }) {
  const { token, user } = useAuth(); const { palette, tokens } = useTheme();
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><AppPageHeader title={title} subtitle={subtitle} onBack={() => router.replace((backToHome ? '/dashboard/company/keuangan' : '/dashboard/company/keuangan/modal-investasi') as any)} backAccessibilityLabel={backToHome ? 'Kembali ke Keuangan' : 'Kembali ke Modal dan Investasi'} /><KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}><ScrollView style={styles.flex} contentContainerStyle={styles.content} refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} colors={[palette.primary]} /> : undefined} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}>{children}</ScrollView>{stickyFooter}</KeyboardAvoidingView></SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1 }, flex: { flex: 1 }, content: { paddingHorizontal: 12, paddingTop: 11, paddingBottom: 24, gap: 10 } });
