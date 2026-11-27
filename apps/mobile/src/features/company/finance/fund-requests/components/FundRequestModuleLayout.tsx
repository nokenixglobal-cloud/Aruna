import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export function FundRequestModuleLayout({ title, subtitle, children, backToFinance = false, onRefresh, refreshing = false, stickyFooter }: { title: string; subtitle: string; children: ReactNode; backToFinance?: boolean; onRefresh?: () => void; refreshing?: boolean; stickyFooter?: ReactNode }) {
  const { token, user } = useAuth();
  const { palette, tokens } = useTheme();
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><AppPageHeader title={title} subtitle={subtitle} onBack={() => router.replace((backToFinance ? '/dashboard/company/keuangan' : '/dashboard/company/keuangan/permintaan-dana') as any)} backAccessibilityLabel={backToFinance ? 'Kembali ke Keuangan' : 'Kembali ke Permintaan Dana'} /><KeyboardAvoidingView style={styles.keyboardArea} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}><ScrollView style={styles.scroll} contentContainerStyle={styles.content} refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} colors={[palette.primary]} /> : undefined} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}>{children}</ScrollView>{stickyFooter}</KeyboardAvoidingView></SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, keyboardArea: { flex: 1 }, scroll: { flex: 1 }, content: { paddingHorizontal: 12, paddingTop: 11, paddingBottom: 24, gap: 10 } });
