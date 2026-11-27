//=============================================================
//apps\mobile\src\components\ui\buttons\AppActionMenuButton.tsx
//=============================================================
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useTheme } from '@/theme';

export type AppActionMenuItem = {
  key: string;
  label: string;
  icon: SymbolViewProps['name'];
  onPress: () => void;
  description?: string;
  danger?: boolean;
  disabled?: boolean;
};
type Props = { title?: string; subtitle?: string; accessibilityLabel?: string; items: AppActionMenuItem[]; floating?: boolean };

/** Shared overflow action trigger with a theme-aware bottom sheet action list. */
export function AppActionMenuButton({ title = 'Aksi lainnya', subtitle, accessibilityLabel = 'Buka menu aksi', items, floating = false }: Props) {
  const { mode, palette, tokens } = useTheme();
  const [visible, setVisible] = useState(false);
  const closeAndRun = (action: AppActionMenuItem) => {
    if (action.disabled) return;
    setVisible(false);
    setTimeout(action.onPress, 160);
  };
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ expanded: visible }} onPress={() => setVisible(true)} hitSlop={7} style={({ pressed }) => [styles.trigger, floating && styles.floatingTrigger, { backgroundColor: floating ? mode === 'dark' ? 'rgba(18, 24, 35, 0.78)' : 'rgba(255, 255, 255, 0.82)' : tokens.surfaceSoft, borderColor: tokens.borderSoft, opacity: pressed ? 0.7 : 1 }]}>
      <View style={[styles.triggerIcon, floating && styles.floatingTriggerIcon]}><SymbolView name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }} size={floating ? 15 : 18} tintColor={tokens.foreground} /></View>
    </Pressable>
    <AppBottomSheet visible={visible} onClose={() => setVisible(false)} title={title} subtitle={subtitle} maxHeight="72%" sheetStyle={styles.sheet}>
      <View style={styles.list}>{items.map((item, index) => {
        const color = item.danger ? palette.danger : palette.primary;
        return <Pressable key={item.key} accessibilityRole="button" accessibilityState={{ disabled: item.disabled }} disabled={item.disabled} onPress={() => closeAndRun(item)} style={({ pressed }) => [styles.row, { borderBottomColor: tokens.borderSoft, opacity: item.disabled ? 0.42 : pressed ? 0.72 : 1 }, index === items.length - 1 && styles.lastRow]}>
          <View style={[styles.iconFrame, { backgroundColor: item.danger ? tokens.dangerSoft : tokens.primarySoft }]}><SymbolView name={item.icon} size={17} tintColor={color} /></View>
          <View style={styles.copy}><Text style={[styles.label, { color: item.danger ? palette.danger : tokens.foreground }]}>{item.label}</Text>{!!item.description && <Text style={[styles.description, { color: tokens.textSoft }]}>{item.description}</Text>}</View>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textMuted} />
        </Pressable>;
      })}</View>
    </AppBottomSheet>
  </>;
}

const styles = StyleSheet.create({ trigger: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 8 }, floatingTrigger: { width: 32, height: 24, borderRadius: 0, borderTopRightRadius: 8, borderBottomLeftRadius: 8, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.14, shadowRadius: 3 }, triggerIcon: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' }, floatingTriggerIcon: { width: 16, height: 16, transform: [{ translateY: -2 }] }, sheet: { paddingHorizontal: 15, borderTopLeftRadius: 18, borderTopRightRadius: 18 }, list: { gap: 1 }, row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 }, lastRow: { borderBottomWidth: 0 }, iconFrame: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 2 }, label: { fontSize: 11, fontWeight: '800' }, description: { fontSize: 8, lineHeight: 12 } });
