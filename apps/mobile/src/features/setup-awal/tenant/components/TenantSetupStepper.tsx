import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';

const STEPS = ['Bidang', 'Data toko', 'Dokumen Pemilik', 'Payment', 'Selesai'];

export function TenantSetupStepper({ currentStep }: { currentStep: 1 | 2 | 3 | 4 | 5 }) {
  const { palette, tokens } = useTheme();

  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: 5, now: currentStep }} style={styles.container}>
      <Text style={[styles.heading, { color: tokens.foreground }]}>Pendaftaran Dashboard Standar</Text>
      <View style={styles.steps}>
        {STEPS.map((label, index) => {
          const number = index + 1;
          const complete = number < currentStep;
          const current = number === currentStep;
          const active = number <= currentStep;
          return (
            <View key={label} style={styles.step}>
              <View style={styles.trackRow}>
                {index > 0 && <View style={[styles.track, { backgroundColor: active ? palette.primary : tokens.borderSoft }]} />}
                <View style={[styles.node, { backgroundColor: complete ? palette.primary : tokens.surfaceSoft, borderColor: active ? palette.primary : tokens.borderSoft }]}>
                  <Text style={[styles.nodeText, { color: complete ? palette.primaryForeground : active ? palette.primary : tokens.textSoft }]}>{complete ? '✓' : number}</Text>
                </View>
                {index < STEPS.length - 1 && <View style={[styles.track, { backgroundColor: number < currentStep ? palette.primary : tokens.borderSoft }]} />}
              </View>
              <Text numberOfLines={2} style={[styles.label, { color: active ? tokens.foreground : tokens.textSoft }]}>{label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginHorizontal: 12, marginTop: 6, paddingHorizontal: 4, paddingVertical: 6, gap: 8 },
  heading: { fontSize: 11, fontWeight: '800' },
  steps: { flexDirection: 'row' },
  step: { flex: 1, minWidth: 0, alignItems: 'center' },
  trackRow: { width: '100%', height: 25, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 2 },
  node: { width: 23, height: 23, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  nodeText: { fontSize: 9, fontWeight: '900' },
  label: { marginTop: 4, minHeight: 23, fontSize: 8, fontWeight: '700', lineHeight: 10, textAlign: 'center' },
});
