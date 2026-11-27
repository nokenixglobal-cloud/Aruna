import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';

export function AssetModuleLoading({ label = 'Memuat data aset…' }: { label?: string }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>{label}</Text></View>;
}

export function AssetModuleNotice({ message, danger = false }: { message: string; danger?: boolean }) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.body, { color: danger ? palette.danger : tokens.textSoft }]}>{message}</Text></AppCard>;
}

export function AssetModuleHeading({ title, detail }: { title: string; detail?: string }) {
  const { tokens } = useTheme();
  return <View style={styles.heading}><Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text>{!!detail && <Text style={[styles.caption, { color: tokens.textSoft }]}>{detail}</Text>}</View>;
}

const styles = StyleSheet.create({ loading: { minHeight: 140, alignItems: 'center', justifyContent: 'center', gap: 8 }, heading: { gap: 3, marginTop: 3 }, title: { fontSize: 12, fontWeight: '900' }, caption: { fontSize: 9 }, body: { fontSize: 9, lineHeight: 14 } });
