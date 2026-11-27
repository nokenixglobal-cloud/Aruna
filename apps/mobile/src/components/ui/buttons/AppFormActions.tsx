import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppButton } from './AppButton';

export type AppFormActionsProps = {
  onCancel: () => void;
  onSubmit: () => void;
  cancelLabel?: string;
  submitLabel?: string;
  cancelDisabled?: boolean;
  submitDisabled?: boolean;
  submitting?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Consistent paired actions for mobile forms and bottom sheets. */
export function AppFormActions({
  onCancel,
  onSubmit,
  cancelLabel = 'Batal',
  submitLabel = 'Simpan',
  cancelDisabled = false,
  submitDisabled = false,
  submitting = false,
  style,
}: AppFormActionsProps) {
  return (
    <View style={[styles.row, style]}>
      <AppButton
        title={cancelLabel}
        variant="outline"
        size="small"
        disabled={cancelDisabled || submitting}
        onPress={onCancel}
        style={styles.button}
        textStyle={styles.label}
      />
      <AppButton
        title={submitLabel}
        size="small"
        loading={submitting}
        disabled={submitDisabled}
        onPress={onSubmit}
        style={styles.button}
        textStyle={styles.label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  button: { flex: 1, minWidth: 0, minHeight: 38, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 },
  label: { fontSize: 11, lineHeight: 15, fontWeight: '700' },
});
