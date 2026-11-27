//========================================================
//apps\mobile\src\components\ui\overlays\AppSideDrawer.tsx
//========================================================
import type { PropsWithChildren } from 'react';
import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

type AppSideDrawerProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
}>;

/** Reusable left-side navigation drawer for native screens. */
export function AppSideDrawer({ visible, onClose, children }: AppSideDrawerProps) {
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { tokens } = useTheme();
  const drawerWidth = Math.min(screenWidth * 0.86, 360);
  const translateX = useRef(new Animated.Value(-drawerWidth)).current;

  useEffect(() => {
    translateX.setValue(-drawerWidth);
  }, [drawerWidth, translateX]);

  const openDrawer = () => Animated.timing(translateX, { toValue: 0, duration: 230, useNativeDriver: true }).start();

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onShow={openDrawer} onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable accessibilityRole="button" accessibilityLabel="Tutup navigasi" onPress={onClose} style={styles.backdrop} />
        <Animated.View style={[styles.drawer, { width: drawerWidth, paddingTop: Math.max(insets.top, 12), paddingBottom: Math.max(insets.bottom, 12), backgroundColor: tokens.card, borderRightColor: tokens.borderSoft, transform: [{ translateX }] }]}>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8, 14, 27, 0.58)' },
  drawer: { height: '100%', borderRightWidth: StyleSheet.hairlineWidth, elevation: 24, shadowColor: '#000', shadowOffset: { width: 8, height: 0 }, shadowOpacity: 0.2, shadowRadius: 22, paddingHorizontal: 14 },
});
