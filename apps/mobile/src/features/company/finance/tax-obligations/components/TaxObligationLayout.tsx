import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export function TaxObligationLayout({ children, onRefresh, refreshing = false, stickyFooter }: { children: ReactNode; onRefresh: () => void; refreshing: boolean; stickyFooter: ReactNode }) {
  const { token, user } = useAuth(); const { palette, tokens } = useTheme();
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><AppPageHeader title="Pajak & Kewajiban" subtitle="Keuangan · Company" onBack={() => router.replace('/dashboard/company/keuangan' as any)} backAccessibilityLabel="Kembali ke Keuangan" /><KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}><ScrollView style={styles.flex} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} colors={[palette.primary]} />} keyboardShouldPersistTaps="handled">{children}</ScrollView>{stickyFooter}</KeyboardAvoidingView></SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, flex: { flex: 1 }, content: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 24, gap: 9 } });
