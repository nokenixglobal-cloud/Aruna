
//=====================================================
//apps\mobile\src\components\theme\ThemeColorPicker.tsx
//=====================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { THEMES } from '@/theme/themes';
import type { ThemeColor } from '@/theme/theme-types';

const colors = Object.keys(THEMES) as ThemeColor[];

type ThemeColorPickerProps = {
  selectedColor?: ThemeColor;
  selectedCustomPalette?: import('@/theme').CustomThemePalette | null;
  accentColor?: string;
  onSelectColor?: (color: ThemeColor) => void;
};

export function ThemeColorPicker({ selectedColor, selectedCustomPalette, accentColor, onSelectColor }: ThemeColorPickerProps = {}) {
  const { color, setColor, customPalette, palette, tokens } = useTheme();
  const activeColor = selectedColor ?? color;
  const activeCustomPalette = selectedCustomPalette === undefined ? customPalette : selectedCustomPalette;
  const activeAccent = accentColor ?? palette.primary;
  return (
    <View style={styles.container}>
      <Text style={[styles.heading, { color: tokens.textSoft }]}>WARNA TAMPILAN</Text>
      <View style={styles.grid}>
        {colors.map((item) => {
          const theme = THEMES[item];
          const active = !activeCustomPalette && activeColor === item;
          return (
            <Pressable key={item} accessibilityRole="button" accessibilityLabel={`Pilih warna ${theme.name}`} accessibilityState={{ selected: active }} onPress={() => onSelectColor ? onSelectColor(item) : setColor(item)} style={styles.item}>
              <View style={[styles.swatchBorder, { borderColor: active ? activeAccent : tokens.borderSoft }]}>
                <View style={[styles.swatch, { backgroundColor: theme.primary }]}>{active && <Text style={styles.check}>✓</Text>}</View>
              </View>
              <Text style={[styles.label, { color: active ? tokens.foreground : tokens.textSoft }]}>{theme.name}</Text>
            </Pressable>
          );
        })}
      </View>
      {activeCustomPalette && <View style={[styles.customNotice, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.customText, { color: activeAccent }]}>Warna custom sedang dipilih</Text></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  heading: { fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  item: { width: '19%', alignItems: 'center', gap: 5 },
  swatchBorder: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: 13, padding: 2 },
  swatch: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  check: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  label: { fontSize: 9, fontWeight: '600' },
  customNotice: { borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8 },
  customText: { fontSize: 10, fontWeight: '700' },
});
