//==============================================
//apps\mobile\src\components\theme\ThemeMenu.tsx
//==============================================
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useTheme } from '@/theme';
import { ThemeColorPicker } from './ThemeColorPicker';
import { ThemeCustomizer } from './ThemeCustomizer';

export function ThemeMenu() {
  const [visible, setVisible] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const { mode, setMode, palette, tokens } = useTheme();

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel="Atur tampilan aplikasi" onPress={() => setVisible(true)} style={[styles.trigger, { backgroundColor: tokens.card, borderColor: tokens.borderSoft }]}>
        <Text style={[styles.triggerIcon, { color: palette.primary }]}>◐</Text>
      </Pressable>
      <AppBottomSheet visible={visible} onClose={() => setVisible(false)} title="Tampilan" subtitle="Sesuaikan mode dan warna aplikasi." scrollable contentContainerStyle={styles.menuContent} closeLabel="Tutup pengaturan tampilan">
              <View style={styles.modeBlock}>
                <Text style={[styles.sectionLabel, { color: tokens.textSoft }]}>MODE TAMPILAN</Text>
                <View style={styles.modeRow}>
                  <Pressable accessibilityRole="button" accessibilityState={{ selected: mode === 'light' }} onPress={() => setMode('light')} style={[styles.modeOption, { backgroundColor: mode === 'light' ? tokens.card : tokens.surfaceSoft, borderColor: mode === 'light' ? palette.primary : tokens.borderSoft }]}><Text style={[styles.modeIcon, { color: palette.primary }]}>☼</Text><Text style={[styles.modeText, { color: tokens.foreground }]}>Light</Text></Pressable>
                  <Pressable accessibilityRole="button" accessibilityState={{ selected: mode === 'dark' }} onPress={() => setMode('dark')} style={[styles.modeOption, { backgroundColor: mode === 'dark' ? tokens.card : tokens.surfaceSoft, borderColor: mode === 'dark' ? palette.primary : tokens.borderSoft }]}><Text style={[styles.modeIcon, { color: palette.primary }]}>☾</Text><Text style={[styles.modeText, { color: tokens.foreground }]}>Dark</Text></Pressable>
                </View>
              </View>
              <ThemeColorPicker />
              <Pressable onPress={() => setShowCustomizer((value) => !value)} style={[styles.customToggle, { borderColor: tokens.borderSoft }]}><Text style={[styles.customToggleText, { color: palette.primary }]}>{showCustomizer ? 'Tutup custom theme' : 'Atur warna custom'}</Text><Text style={[styles.chevron, { color: palette.primary }]}>{showCustomizer ? '−' : '+'}</Text></Pressable>
              {showCustomizer && <ThemeCustomizer />}
      </AppBottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 12, elevation: 2, shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 5 },
  triggerIcon: { fontSize: 20, lineHeight: 23, fontWeight: '700' },
  menuContent: { gap: 18, paddingTop: 12, paddingBottom: 10 },
  modeBlock: { gap: 8 },
  sectionLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  modeRow: { flexDirection: 'row', gap: 9 },
  modeOption: { flex: 1, minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderRadius: 11 },
  modeIcon: { fontSize: 17, fontWeight: '700' },
  modeText: { fontSize: 11, fontWeight: '700' },
  customToggle: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderRadius: 11, paddingHorizontal: 12 },
  customToggleText: { fontSize: 11, fontWeight: '700' },
  chevron: { fontSize: 18, fontWeight: '700' },
});
