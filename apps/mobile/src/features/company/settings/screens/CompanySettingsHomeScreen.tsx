import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { CompanyProfilePageFrame } from '@/features/company/company-profile/components/CompanyProfilePageFrame';
import { useTheme } from '@/theme';
import { SETTINGS_MODULES } from '../utils/settings-modules';
import type { CompanySettingsModuleId } from '../types/settings.types';

export function CompanySettingsHomeScreen() {
  const { palette, tokens } = useTheme();
  const openModule = (id: CompanySettingsModuleId) => router.push(`/dashboard/company/pengaturan/${id}` as any);

  return <CompanyProfilePageFrame title="Pengaturan" subtitle="Pengaturan Company" onBack={() => router.replace('/dashboard' as any)} contentStyle={styles.content}>
      <View style={styles.metrics}>
        <SummaryMetricCard label="Area Pengaturan" value={SETTINGS_MODULES.length} icon="layers" accentColor={palette.primary} />
        <SummaryMetricCard label="Audit Log" value={4} icon="doc.text" accentColor={palette.info} />
        <SummaryMetricCard label="Kontrol Keamanan" value={5} icon="shield" accentColor={palette.warning} />
        <SummaryMetricCard label="Pengguna & Akses" value="Company / Unit" icon="users" accentColor={palette.success} />
      </View>
      <View style={styles.sectionHeading}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Pengaturan Company</Text><Text style={[styles.sectionHint, { color: tokens.textSoft }]}>Pilih submenu yang ingin dibuka.</Text></View>
      <View style={styles.modules}>{SETTINGS_MODULES.map((module, index) => <Pressable key={module.id} accessibilityRole="button" onPress={() => openModule(module.id)} style={({ pressed }) => [styles.modulePressable, pressed && { opacity: 0.8 }]}>
        <AppCard padding={10} radius={8} style={styles.moduleCard}>
          <View style={[styles.moduleIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: module.icon as any, android: iconForAndroid(module.id), web: iconForAndroid(module.id) }} size={17} tintColor={palette.primary} /></View>
          <View style={styles.moduleCopy}><Text style={[styles.moduleTitle, { color: tokens.foreground }]}>{module.title}</Text><Text numberOfLines={2} style={[styles.moduleDescription, { color: tokens.textSoft }]}>{module.description}</Text></View>
          <View style={styles.moduleTrailing}><Text style={[styles.count, { color: palette.primary }]}>{module.id === 'team-access' ? 'Kelola' : module.features.length}</Text><SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} /></View>
        </AppCard>
      </Pressable>)}</View>
  </CompanyProfilePageFrame>;
}

function iconForAndroid(id: CompanySettingsModuleId) {
  const icons: Record<CompanySettingsModuleId, string> = { 'audit-log': 'fact_check', 'format-dokumen': 'description', keamanan: 'verified_user', notifikasi: 'notifications', system: 'settings', 'team-access': 'groups' };
  return icons[id];
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 24, gap: 10 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, sectionHeading: { gap: 3, marginTop: 3 }, sectionTitle: { fontSize: 12, fontWeight: '900' }, sectionHint: { fontSize: 9 }, modules: { gap: 7 }, modulePressable: { width: '100%' }, moduleCard: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: 9 }, moduleIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, moduleCopy: { flex: 1, minWidth: 0, gap: 3 }, moduleTitle: { fontSize: 10, fontWeight: '900' }, moduleDescription: { fontSize: 8, lineHeight: 12 }, moduleTrailing: { alignItems: 'center', gap: 3 }, count: { fontSize: 8, fontWeight: '900' },
});
