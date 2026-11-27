//=========================================================
//apps\mobile\src\components\ui\overlays\AppBottomSheet.tsx
//=========================================================

import { useEffect, useState, type PropsWithChildren, type ReactNode } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

export type AppBottomSheetProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  title?: string;
  titleColor?: string;
  subtitle?: ReactNode;
  subtitleNumberOfLines?: number;
  subtitleTrailing?: ReactNode;
  headerContentStyle?: StyleProp<ViewStyle>;
  header?: ReactNode;
  stickyContent?: ReactNode;
  stickyFooter?: ReactNode;
  showHandle?: boolean;
  showCloseButton?: boolean;
  closeLabel?: string;
  scrollable?: boolean;
  maxHeight?: DimensionValue;
  contentContainerStyle?: StyleProp<ViewStyle>;
  sheetStyle?: StyleProp<ViewStyle>;
}>;

/** Theme-aware bottom sheet shell for account menus, settings, and other repeated mobile drawers. */
export function AppBottomSheet({
  visible,
  onClose,
  title,
  titleColor,
  subtitle,
  subtitleNumberOfLines,
  subtitleTrailing,
  headerContentStyle,
  header,
  stickyContent,
  stickyFooter,
  showHandle = true,
  showCloseButton = true,
  closeLabel = 'Tutup',
  scrollable = false,
  maxHeight = '88%',
  contentContainerStyle,
  sheetStyle,
  children,
}: AppBottomSheetProps) {
  const { palette, tokens } = useTheme();
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const hasTitle = Boolean(title || subtitle);

  useEffect(() => {
    if (!visible) {
      setKeyboardVisible(false);
      return;
    }
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.root} behavior="padding">
        <Pressable accessibilityRole="button" accessibilityLabel="Tutup panel" onPress={onClose} style={styles.backdrop} />
        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            { backgroundColor: tokens.card, borderColor: tokens.borderSoft, maxHeight, paddingBottom: keyboardVisible ? 2 : Math.max(insets.bottom, 12) },
            sheetStyle,
          ]}
        >
          {showHandle && <View style={[styles.handle, { backgroundColor: tokens.border }]} />}
          {header}
          {hasTitle && (
            <View style={[styles.header, { borderBottomColor: tokens.borderSoft }]}>
              <View style={[styles.headerCopy, headerContentStyle]}>
                {!!title && <Text style={[styles.title, { color: titleColor ?? palette.primary }]}>{title}</Text>}
                {!!subtitle && <View style={styles.subtitleRow}><Text numberOfLines={subtitleNumberOfLines} ellipsizeMode="tail" style={[styles.subtitle, { color: tokens.textSoft }]}>{subtitle}</Text>{subtitleTrailing}</View>}
              </View>
              {showCloseButton && <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} hitSlop={8} style={[styles.closeButton, { backgroundColor: tokens.surfaceSoft }]}>
                <Text style={[styles.closeText, { color: tokens.foreground }]}>×</Text>
              </Pressable>}
            </View>
          )}
          {stickyContent && <View style={[styles.stickyContent, { borderBottomColor: tokens.borderSoft }]}>{stickyContent}</View>}
          {scrollable
            ? <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, contentContainerStyle]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always" keyboardDismissMode="none" removeClippedSubviews={false}>{children}</ScrollView>
            : <View style={[styles.content, contentContainerStyle]}>{children}</View>}
          {stickyFooter && <View style={[styles.stickyFooter, { backgroundColor: tokens.card, borderTopColor: tokens.borderSoft }]}>{stickyFooter}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(7, 13, 25, 0.58)' },
  sheet: { width: '100%', alignSelf: 'center', borderWidth: StyleSheet.hairlineWidth, borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingTop: 10, paddingHorizontal: 18, overflow: 'hidden', elevation: 24, shadowColor: '#000000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.16, shadowRadius: 20 },
  handle: { width: 38, height: 4, alignSelf: 'center', borderRadius: 4, marginBottom: 12 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 12, marginBottom: 2 },
  headerCopy: { flex: 1, minWidth: 0 },
  title: { fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  subtitleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', gap: 8 },
  subtitle: { marginTop: 3, fontSize: 11, lineHeight: 16 },
  stickyContent: { paddingTop: 8, paddingBottom: 9, borderBottomWidth: StyleSheet.hairlineWidth },
  stickyFooter: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10, paddingBottom: 2 },
  closeButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  closeText: { fontSize: 24, lineHeight: 27, fontWeight: '300' },
  scroll: { flexShrink: 1 },
  scrollContent: { paddingTop: 10, paddingBottom: 6 },
  content: { paddingTop: 10, paddingBottom: 6 },
});
