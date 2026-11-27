//===========================================================
//apps\mobile\src\components\ui\overlays\AppConfirmDialog.tsx
//===========================================================
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { useTheme } from '@/theme';

type ConfirmTone = 'primary' | 'danger' | 'success' | 'warning';
type ConfirmIcon = 'trash' | 'pause' | 'play' | 'publish' | 'withdraw' | 'calendar' | 'checkmark' | 'info' | 'warning';

type Props = {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  showCancelButton?: boolean;
  tone?: ConfirmTone;
  icon?: ConfirmIcon;
  busy?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const ICONS: Record<ConfirmIcon, { ios: SFSymbol; android: AndroidSymbol; web: AndroidSymbol }> = {
  trash: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' },
  pause: { ios: 'pause.fill', android: 'pause', web: 'pause' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  publish: { ios: 'paperplane.fill', android: 'publish', web: 'publish' },
  withdraw: { ios: 'arrow.uturn.backward', android: 'undo', web: 'undo' },
  calendar: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  checkmark: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
  info: { ios: 'info.circle.fill', android: 'info', web: 'info' },
  warning: { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' },
};

/** Shared, theme-aware dialog for notices and consequential action confirmations. */
export function AppConfirmDialog({
  visible,
  title,
  description,
  confirmLabel = 'Lanjutkan',
  cancelLabel = 'Batal',
  showCancelButton = true,
  tone = 'primary',
  icon = 'play',
  busy = false,
  onClose,
  onConfirm,
}: Props) {
  const { palette, tokens } = useTheme();
  const accent = tone === 'danger' ? palette.danger : tone === 'success' ? palette.success : tone === 'warning' ? palette.warning : palette.primary;
  const iconBackground = tone === 'danger' ? `${palette.danger}16` : tone === 'success' ? `${palette.success}16` : tone === 'warning' ? `${palette.warning}16` : tokens.primarySoft;

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable accessibilityRole="button" accessibilityLabel="Tutup dialog konfirmasi" onPress={onClose} style={styles.backdrop} />
        <View accessibilityViewIsModal style={[styles.dialog, { backgroundColor: tokens.card, borderColor: tokens.borderSoft }]}>
          <View style={[styles.iconWrap, { backgroundColor: iconBackground }]}>
            <SymbolView name={ICONS[icon]} size={22} tintColor={accent} />
          </View>
          <Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text>
          <Text style={[styles.description, { color: tokens.textSoft }]}>{description}</Text>
          <View style={[styles.actions, !showCancelButton && styles.singleAction]}>
            {showCancelButton && <AppButton title={cancelLabel} variant="outline" size="small" labelNumberOfLines={1} disabled={busy} onPress={onClose} style={styles.button} textStyle={styles.buttonLabel} />}
            <AppButton
              title={confirmLabel}
              variant={tone === 'danger' ? 'secondary' : 'primary'}
              size="small"
              labelNumberOfLines={1}
              loading={busy}
              onPress={onConfirm}
              style={[styles.button, !showCancelButton && styles.singleButton, (tone === 'danger' || tone === 'success') && { backgroundColor: accent, borderColor: accent }]}
              textStyle={[styles.buttonLabel, (tone === 'danger' || tone === 'success') && { color: '#FFFFFF' }]}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(7, 13, 25, 0.62)' },
  dialog: { width: '100%', maxWidth: 390, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 22, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 18, elevation: 24, shadowColor: '#000000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.2, shadowRadius: 24 },
  iconWrap: { width: 54, height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 18, marginBottom: 14 },
  title: { fontSize: 17, lineHeight: 23, fontWeight: '900', textAlign: 'center' },
  description: { marginTop: 7, fontSize: 12, lineHeight: 18, textAlign: 'center' },
  actions: { width: '100%', flexDirection: 'row', gap: 9, marginTop: 20 },
  singleAction: { justifyContent: 'center' },
  button: { flex: 1, minHeight: 36, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5 },
  singleButton: { flex: 0, width: 144 },
  buttonLabel: { fontSize: 11, lineHeight: 15 },
});
