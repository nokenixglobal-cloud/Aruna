//=================================================================
//apps\mobile\src\components\ui\overlays\AppBarcodeScannerSheet.tsx
//=================================================================
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult, type BarcodeType } from 'expo-camera';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

const PRODUCT_BARCODE_TYPES: BarcodeType[] = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'code93', 'itf14', 'codabar', 'qr'];

type Props = {
  visible: boolean;
  onClose: () => void;
  onBarcodeScanned: (barcode: string) => void;
};

/** Full-screen, theme-aware camera scanner shared by product and inventory flows. */
export function AppBarcodeScannerSheet({ visible, onClose, onBarcodeScanned }: Props) {
  const { palette, tokens } = useTheme();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [torchEnabled, setTorchEnabled] = useState(false);
  const permissionRequested = useRef(false);
  const scanHandled = useRef(false);

  useEffect(() => {
    if (!visible) {
      permissionRequested.current = false;
      scanHandled.current = false;
      setTorchEnabled(false);
      return;
    }
    if ((!permission || (!permission.granted && permission.canAskAgain)) && !permissionRequested.current) {
      permissionRequested.current = true;
      void requestPermission();
    }
  }, [visible, permission, requestPermission]);

  const handleScan = (result: BarcodeScanningResult) => {
    const barcode = result.data.trim();
    if (!barcode || scanHandled.current) return;
    scanHandled.current = true;
    onBarcodeScanned(barcode);
  };

  return <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={onClose}>
    <View style={[styles.root, { backgroundColor: '#080D16' }]}>
      {permission?.granted && <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torchEnabled}
        barcodeScannerSettings={{ barcodeTypes: PRODUCT_BARCODE_TYPES }}
        onBarcodeScanned={handleScan}
      />}
      <View pointerEvents="box-none" style={[styles.overlay, { paddingTop: Math.max(insets.top, 12), paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Tutup pemindai barcode" onPress={onClose} style={styles.headerButton}>
            <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={18} tintColor="#FFFFFF" />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Pindai barcode</Text>
            <Text style={styles.subtitle}>Arahkan barcode produk ke dalam bingkai</Text>
          </View>
          {permission?.granted && <Pressable accessibilityRole="button" accessibilityLabel={torchEnabled ? 'Matikan lampu kamera' : 'Nyalakan lampu kamera'} onPress={() => setTorchEnabled((value) => !value)} style={[styles.headerButton, torchEnabled && { backgroundColor: palette.primary }]}>
            <SymbolView name={{ ios: torchEnabled ? 'flashlight.on.fill' : 'flashlight.off.fill', android: torchEnabled ? 'flash_on' : 'flash_off', web: torchEnabled ? 'flash_on' : 'flash_off' }} size={18} tintColor="#FFFFFF" />
          </Pressable>}
        </View>

        {permission?.granted ? <View style={styles.scanArea} pointerEvents="none">
          <View style={[styles.scanFrame, { borderColor: palette.primary }]}>
            <View style={[styles.corner, styles.cornerTopLeft, { borderColor: palette.primary }]} />
            <View style={[styles.corner, styles.cornerTopRight, { borderColor: palette.primary }]} />
            <View style={[styles.corner, styles.cornerBottomLeft, { borderColor: palette.primary }]} />
            <View style={[styles.corner, styles.cornerBottomRight, { borderColor: palette.primary }]} />
            <View style={[styles.scanLine, { backgroundColor: palette.primary }]} />
          </View>
        </View> : <View style={[styles.permissionCard, { backgroundColor: tokens.card, borderColor: tokens.borderSoft }]}>
          {!permission ? <ActivityIndicator color={palette.primary} /> : <View style={[styles.permissionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }} size={24} tintColor={palette.primary} /></View>}
          <Text style={[styles.permissionTitle, { color: tokens.foreground }]}>{!permission ? 'Menyiapkan kamera' : 'Akses kamera diperlukan'}</Text>
          <Text style={[styles.permissionDescription, { color: tokens.textSoft }]}>{!permission ? 'Mohon tunggu sebentar.' : 'Izinkan Aruna menggunakan kamera untuk memindai barcode produk.'}</Text>
          {permission && !permission.granted && <Pressable accessibilityRole="button" onPress={() => permission.canAskAgain ? void requestPermission() : void Linking.openSettings()} style={[styles.permissionButton, { backgroundColor: palette.primary }]}>
            <Text style={styles.permissionButtonText}>{permission.canAskAgain ? 'Izinkan kamera' : 'Buka pengaturan'}</Text>
          </Pressable>}
        </View>}

        <View style={styles.footer}>
          <View style={[styles.footerIcon, { backgroundColor: 'rgba(255,255,255,0.12)' }]}><SymbolView name={{ ios: 'barcode.viewfinder', android: 'document_scanner', web: 'document_scanner' }} size={19} tintColor="#FFFFFF" /></View>
          <Text style={styles.footerText}>Pastikan barcode terlihat jelas dan pencahayaan cukup.</Text>
        </View>
      </View>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFill, justifyContent: 'space-between', paddingHorizontal: 18 },
  header: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 11 },
  headerButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.14)' },
  headerCopy: { flex: 1, minWidth: 0 },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  subtitle: { marginTop: 2, color: 'rgba(255,255,255,0.76)', fontSize: 10, lineHeight: 14 },
  scanArea: { alignItems: 'center', justifyContent: 'center' },
  scanFrame: { width: '88%', maxWidth: 340, height: 190, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 18, backgroundColor: 'rgba(4,10,18,0.08)' },
  corner: { position: 'absolute', width: 27, height: 27, borderWidth: 4, borderRadius: 5 },
  cornerTopLeft: { top: -2, left: -2, borderRightWidth: 0, borderBottomWidth: 0 },
  cornerTopRight: { top: -2, right: -2, borderLeftWidth: 0, borderBottomWidth: 0 },
  cornerBottomLeft: { bottom: -2, left: -2, borderRightWidth: 0, borderTopWidth: 0 },
  cornerBottomRight: { bottom: -2, right: -2, borderLeftWidth: 0, borderTopWidth: 0 },
  scanLine: { width: '84%', height: 2, opacity: 0.9 },
  permissionCard: { alignSelf: 'center', width: '100%', maxWidth: 360, alignItems: 'center', gap: 9, borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, paddingHorizontal: 20, paddingVertical: 24 },
  permissionIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  permissionTitle: { fontSize: 15, fontWeight: '800', textAlign: 'center' },
  permissionDescription: { maxWidth: 280, fontSize: 11, lineHeight: 16, textAlign: 'center' },
  permissionButton: { minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 9, paddingHorizontal: 16, marginTop: 4 },
  permissionButtonText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  footer: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  footerIcon: { width: 33, height: 33, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  footerText: { maxWidth: 280, color: 'rgba(255,255,255,0.82)', fontSize: 10, lineHeight: 15, textAlign: 'center' },
});
