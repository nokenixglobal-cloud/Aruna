//=======================================================================================
//apps\mobile\src\features\company\company-profile\components\CompanyProfilePageFrame.tsx
//=======================================================================================
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { useTheme } from '@/theme';

type Props = PropsWithChildren<{
  title: string;
  subtitle: string;
  onBack: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  stickyFooter?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}>;

export function CompanyProfilePageFrame({ title, subtitle, onBack, onRefresh, refreshing = false, stickyFooter, contentStyle, children }: Props) {
  const { palette, tokens } = useTheme();
  const insets = useSafeAreaInsets();
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]} edges={['top', 'left', 'right']}>
    <AppPageHeader title={title} subtitle={subtitle} onBack={onBack} backAccessibilityLabel="Kembali ke Company Profile" trailing={onRefresh ? <Pressable accessibilityRole="button" accessibilityLabel={`Muat ulang ${title}`} accessibilityState={{ disabled: refreshing }} disabled={refreshing} onPress={onRefresh} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable> : undefined} />
    <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom + 12, 20) }, contentStyle]} refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} /> : undefined} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
    {stickyFooter ? <View style={{ paddingBottom: Math.max(insets.bottom, 5) }}>{stickyFooter}</View> : null}
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, scroll: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 16, gap: 9 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' } });
