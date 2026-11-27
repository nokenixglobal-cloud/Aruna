import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';

export type AppFilterTabOption<Value extends string = string> = { value: Value; label: string };

type Props<Value extends string> = {
  options: AppFilterTabOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  accessibilityLabel?: string;
  scrollable?: boolean;
};

/** Compact, theme-aware segmented filters for switching list views and date ranges. */
export function AppFilterTabs<Value extends string>({ options, value, onValueChange, accessibilityLabel = 'Filter daftar', scrollable = false }: Props<Value>) {
  const { palette, tokens } = useTheme();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [scrollOffset, setScrollOffset] = useState(0);
  const hasOverflow = scrollable && contentWidth > containerWidth + 1;
  const scrollViewportWidth = Math.max(0, containerWidth - (hasOverflow ? 62 : 0));
  const maxScrollOffset = Math.max(0, contentWidth - scrollViewportWidth);
  const canScrollLeft = hasOverflow && scrollOffset > 2;
  const canScrollRight = hasOverflow && scrollOffset < maxScrollOffset - 2;

  const renderOptions = () => options.map((option) => {
    const selected = value === option.value;
    return <Pressable
      key={option.value}
      accessibilityRole="tab"
      accessibilityLabel={option.label}
      accessibilityState={{ selected }}
      onPress={() => onValueChange(option.value)}
      style={({ pressed }) => [styles.tab, scrollable ? styles.scrollTab : styles.equalTab, { backgroundColor: selected ? palette.primary : 'transparent', borderColor: selected ? palette.primary : 'transparent', opacity: pressed ? 0.78 : 1 }]}
    >
      <Text numberOfLines={1} style={[styles.label, { color: selected ? palette.primaryForeground : tokens.textSoft }]}>{option.label}</Text>
    </Pressable>;
  });

  const scrollByPage = (direction: -1 | 1) => {
    const distance = Math.max(100, scrollViewportWidth * 0.72);
    const nextOffset = Math.max(0, Math.min(maxScrollOffset, scrollOffset + distance * direction));
    scrollRef.current?.scrollTo({ x: nextOffset, animated: true });
  };

  return <View onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)} accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} style={[styles.container, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
    {scrollable
      ? <View style={styles.scrollRow}>
        {hasOverflow && <ArrowControl direction="left" enabled={canScrollLeft} onPress={() => scrollByPage(-1)} />}
        <ScrollView
          ref={scrollRef}
          horizontal
          style={styles.scrollArea}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          onContentSizeChange={(width) => setContentWidth(width)}
          onScroll={(event) => setScrollOffset(event.nativeEvent.contentOffset.x)}
          scrollEventThrottle={16}
        >{renderOptions()}</ScrollView>
        {hasOverflow && <ArrowControl direction="right" enabled={canScrollRight} onPress={() => scrollByPage(1)} />}
      </View>
      : <View style={styles.row}>{renderOptions()}</View>}
  </View>;
}

function ArrowControl({ direction, enabled, onPress }: { direction: 'left' | 'right'; enabled: boolean; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  return <Pressable
    accessibilityRole="button"
    accessibilityLabel={direction === 'left' ? 'Geser tab ke kiri' : 'Geser tab ke kanan'}
    accessibilityState={{ disabled: !enabled }}
    disabled={!enabled}
    onPress={onPress}
    hitSlop={3}
    style={({ pressed }) => [styles.arrowButton, { backgroundColor: enabled ? tokens.card : 'transparent', opacity: pressed ? 0.72 : enabled ? 1 : 0.42 }]}
  >
    <SymbolView name={{ ios: direction === 'left' ? 'chevron.left' : 'chevron.right', android: direction === 'left' ? 'chevron_left' : 'chevron_right', web: direction === 'left' ? 'chevron_left' : 'chevron_right' }} size={15} tintColor={enabled ? palette.primary : tokens.textMuted} />
  </Pressable>;
}

const styles = StyleSheet.create({
  container: { width: '100%', minHeight: 36, flexDirection: 'row', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 9, padding: 3 },
  row: { flex: 1, flexDirection: 'row', gap: 3 },
  scrollRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 0 },
  scrollArea: { flex: 1, minWidth: 0 },
  scrollContent: { flexDirection: 'row', gap: 3 },
  arrowButton: { width: 26, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 7 },
  tab: { minHeight: 29, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 7, paddingHorizontal: 10 },
  equalTab: { flex: 1, minWidth: 0 },
  scrollTab: { minWidth: 58 },
  label: { fontSize: 9, lineHeight: 13, fontWeight: '800' },
});
