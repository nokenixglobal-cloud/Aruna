import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

type Props = PropsWithChildren<{ title: string; subtitle: string; refreshing: boolean; onRefresh: () => void; stickyFooter?: ReactNode; backTo?: string }>;

export function AssetsModuleLayout({ title, subtitle, refreshing, onRefresh, stickyFooter, backTo, children }: Props) {
  const { token, user } = useAuth();
  const { palette, tokens } = useTheme();
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      <AppPageHeader
        title={title}
        subtitle={subtitle}
        onBack={() => router.replace((backTo || '/dashboard/company/assets') as any)}
        backAccessibilityLabel="Kembali ke aset"
        trailing={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Muat ulang data aset"
            onPress={onRefresh}
            style={styles.refresh}
          >
            <SymbolView
              name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
              size={18}
              tintColor={palette.primary}
            />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={palette.primary}
          />
        }
      >
        {children}
      </ScrollView>
      {stickyFooter ? (
        <AppStickyActionCard style={styles.sticky}>{stickyFooter}</AppStickyActionCard>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { padding: 12, paddingBottom: 20, gap: 9 }, refresh: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }, sticky: { paddingHorizontal: 8 } });
