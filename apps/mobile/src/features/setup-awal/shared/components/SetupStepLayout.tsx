//=========================================================================
//apps\mobile\src\features\setup-awal\shared\components\SetupStepLayout.tsx
//=========================================================================

import type { PropsWithChildren } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { useTheme } from '@/theme';

type Props = PropsWithChildren<{
  step: 1 | 2 | 3 | 4 | 5;
  title: string;
  loading: boolean;
  error: string;
  busy?: boolean;
  continueDisabled?: boolean;
  continueLabel: string;
  onContinue: () => void;
  onBack?: () => void;
  onOpenCatalog?: () => void;
}>;

export function SetupStepLayout({ step, title, loading, error, busy, continueDisabled, continueLabel, onContinue, onBack, onOpenCatalog, children }: Props) {
  const { palette, tokens } = useTheme();
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <View style={[styles.header, { borderBottomColor: tokens.borderSoft }]}>
      <Text style={[styles.eyebrow, { color: palette.primary }]}>SETUP AWAL · {step}/6</Text>
      <Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text>
    </View>
    {loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /></View> : <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {children}
      {!!error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text>}
      <View style={styles.actions}>
        {onBack && <AppButton title="Kembali" variant="outline" size="small" onPress={onBack} style={styles.action} />}
        <AppButton title={continueLabel} size="small" loading={busy} disabled={continueDisabled} onPress={onContinue} style={styles.action} />
        {onOpenCatalog && <AppButton title="Ke katalog" variant="ghost" size="small" onPress={onOpenCatalog} style={styles.catalogAction} />}
      </View>
    </ScrollView>}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  title: { marginTop: 4, fontSize: 19, fontWeight: '800' },
  content: { padding: 14, gap: 12, paddingBottom: 26 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { fontSize: 11, lineHeight: 16 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { flex: 1, minHeight: 40 },
  catalogAction: { minHeight: 40 },
});
