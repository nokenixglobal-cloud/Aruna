//====================================================
//apps\mobile\src\components\theme\ThemeCustomizer.tsx
//====================================================

import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '@/theme';
import { createCustomPalette } from '@/theme/themes';
import type { ThemeColor, ThemePalette } from '@/theme/theme-types';

const fields: Array<{ key: keyof ThemePalette; label: string }> = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'accent', label: 'Accent' },
  { key: 'success', label: 'Success' },
  { key: 'warning', label: 'Warning' },
  { key: 'danger', label: 'Danger' },
  { key: 'info', label: 'Info' },
];

type ThemeCustomizerProps = {
  showHeader?: boolean;
  value?: ThemePalette;
  baseColor?: ThemeColor;
  accentColor?: string;
  onApply?: (palette: ThemePalette) => void;
  onReset?: () => void;
};

export function ThemeCustomizer({ showHeader = true, value, baseColor, accentColor, onApply, onReset }: ThemeCustomizerProps = {}) {
  const { palette, color, customPalette, setCustomPalette, resetCustomPalette, tokens } = useTheme();
  const sourcePalette = value ?? customPalette ?? palette;
  const [draft, setDraft] = useState<ThemePalette>(sourcePalette);
  const buttonColor = accentColor ?? sourcePalette.primary;

  useEffect(() => { setDraft(value ?? customPalette ?? palette); }, [value, color, customPalette, palette]);

  const update = (key: keyof ThemePalette, value: string) => setDraft((current) => ({ ...current, [key]: value, name: 'Custom' }));
  const valid = fields.every(({ key }) => /^#[\da-f]{6}$/i.test(String(draft[key])));

  return (
    <View style={[styles.container, { borderColor: tokens.borderSoft, backgroundColor: tokens.card }]}>
      {showHeader && <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          <Text style={[styles.title, { color: tokens.foreground }]}>Custom theme</Text>
          <Text style={[styles.description, { color: tokens.textSoft }]}>Atur warna utama dan warna status aplikasi.</Text>
        </View>
        {customPalette && <View style={[styles.activeTag, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.activeTagText, { color: palette.primary }]}>AKTIF</Text></View>}
      </View>}

      <View style={styles.grid}>
        {fields.map(({ key, label }) => (
          <View key={key} style={styles.field}>
            <Text style={[styles.label, { color: tokens.textSoft }]}>{label}</Text>
            <View style={[styles.inputWrap, { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}>
              <View style={[styles.colorDot, { backgroundColor: /^#[\da-f]{6}$/i.test(String(draft[key])) ? String(draft[key]) : tokens.border }]} />
              <TextInput value={String(draft[key])} onChangeText={(value) => update(key, value.toUpperCase())} autoCapitalize="characters" autoCorrect={false} maxLength={7} style={[styles.input, { color: tokens.inputText }]} accessibilityLabel={`${label} theme color`} />
            </View>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => { const preset = createCustomPalette(baseColor ?? color); setDraft(preset); if (onReset) onReset(); else resetCustomPalette(); }} style={[styles.resetButton, { borderColor: tokens.borderSoft }]}><Text style={[styles.resetText, { color: tokens.textSoft }]}>Reset preset</Text></Pressable>
        <Pressable disabled={!valid} onPress={() => { const next = { ...draft, name: 'Custom' }; if (onApply) onApply(next); else setCustomPalette(next); }} style={[styles.applyButton, { backgroundColor: buttonColor, opacity: valid ? 1 : 0.5 }]}><Text style={styles.applyText}>Gunakan custom</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 14 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headingCopy: { flex: 1 },
  title: { fontSize: 13, fontWeight: '800' },
  description: { marginTop: 3, fontSize: 10, lineHeight: 15 },
  activeTag: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 5 },
  activeTagText: { fontSize: 8, fontWeight: '800', letterSpacing: 0.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  field: { width: '48%', gap: 5 },
  label: { fontSize: 9, fontWeight: '700' },
  inputWrap: { height: 38, flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderRadius: 9, paddingHorizontal: 7 },
  colorDot: { width: 15, height: 15, borderRadius: 5 },
  input: { flex: 1, height: 36, paddingVertical: 0, fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  resetButton: { minHeight: 37, justifyContent: 'center', borderWidth: 1, borderRadius: 9, paddingHorizontal: 11 },
  resetText: { fontSize: 9, fontWeight: '700' },
  applyButton: { minHeight: 37, justifyContent: 'center', borderRadius: 9, paddingHorizontal: 12 },
  applyText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
});
