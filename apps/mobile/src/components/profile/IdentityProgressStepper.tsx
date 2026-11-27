import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { router } from 'expo-router';
import { useTheme } from '@/theme';

type Props = {
  activeStep: 'summary' | 'biodata' | 'address' | 'complete';
  profileComplete: boolean;
  shippingAddressComplete?: boolean;
  nextPath?: string;
};

export function IdentityProgressStepper({ activeStep, profileComplete, shippingAddressComplete = false, nextPath = '/profile/data-diri/selesai' }: Props) {
  const { palette, tokens } = useTheme();
  const safeNext = nextPath === '/profile/data-diri'
    ? '/profile/data-diri/selesai'
    : nextPath.startsWith('/') && !nextPath.startsWith('//')
      ? nextPath
      : '/profile/data-diri/selesai';
  const steps = [
    { id: 'summary' as const, label: 'Ringkasan', done: activeStep !== 'summary', current: activeStep === 'summary', icon: 'list.bullet.rectangle', materialIcon: 'list_alt' },
    { id: 'biodata' as const, label: 'Biodata Pribadi', done: profileComplete && activeStep !== 'biodata', current: activeStep === 'biodata', icon: 'person.text.rectangle', materialIcon: 'person' },
    { id: 'address' as const, label: 'Alamat Pengiriman', done: (shippingAddressComplete || activeStep === 'complete') && activeStep !== 'address', current: activeStep === 'address', icon: 'shippingbox', materialIcon: 'local_shipping' },
    { id: 'complete' as const, label: 'Selesai', done: false, current: activeStep === 'complete', icon: 'checkmark', materialIcon: 'check' },
  ];
  const activeIndex = steps.findIndex((step) => step.current);
  const progressWidth = activeIndex > 0 ? `${(activeIndex / (steps.length - 1)) * 75}%` : '0%';
  const goTo = (id: 'summary' | 'biodata' | 'address' | 'complete') => {
    if (id === 'summary') router.push(`/profile/data-diri?next=${encodeURIComponent(safeNext)}` as any);
    else if (id === 'biodata') router.push(`/profile/data-diri/biodata-pribadi?next=${encodeURIComponent(safeNext)}` as any);
    else if (id === 'address' && profileComplete) router.push({ pathname: '/profile/data-diri/alamat-pengiriman', params: { next: safeNext } } as any);
    else if (id === 'complete' && shippingAddressComplete) router.push({ pathname: '/profile/data-diri/selesai', params: { next: safeNext } } as any);
  };

  return <View style={[styles.wrap, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
    <Text style={[styles.heading, { color: tokens.foreground }]}>Lengkapi identitas akun</Text>
    <View style={styles.steps}>
      {activeIndex > 0 && <View pointerEvents="none" style={[styles.track, { backgroundColor: palette.primary, width: progressWidth }]} />}
      {steps.map((step) => {
        const color = step.current ? palette.primary : step.done ? palette.success : tokens.textSoft;
        const disabled = step.current || step.id === 'address' && !profileComplete || step.id === 'complete' && !shippingAddressComplete;
        return <Pressable key={step.id} disabled={disabled} onPress={() => goTo(step.id)} style={styles.step}>
          <View style={styles.nodeRow}>
            <View style={[styles.node, { borderColor: color, backgroundColor: step.done ? color : tokens.surfaceSoft }]}>
              <SymbolView name={{ ios: step.done ? 'checkmark' : step.icon, android: step.done ? 'check' : step.materialIcon, web: step.done ? 'check' : step.materialIcon }} size={15} tintColor={step.done ? palette.primaryForeground : color} />
            </View>
          </View>
          <Text style={[styles.label, { color: step.current || step.done ? tokens.foreground : tokens.textSoft }]}>{step.label}</Text>
          <Text style={[styles.status, { color }]}>{step.current ? 'Langkah aktif' : step.done ? 'Selesai' : 'Berikutnya'}</Text>
        </Pressable>;
      })}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  wrap: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 14, gap: 5 },
  heading: { fontSize: 13, fontWeight: '800' },
  steps: { flexDirection: 'row', position: 'relative', marginTop: 11 },
  step: { flex: 1, minWidth: 0 },
  track: { position: 'absolute', top: 13, left: '12.5%', height: 4, borderRadius: 999 },
  nodeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  node: { width: 30, height: 30, borderWidth: 1.5, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 10, fontWeight: '700', marginTop: 6, textAlign: 'center' },
  status: { fontSize: 9, marginTop: 2, textAlign: 'center' },
});
