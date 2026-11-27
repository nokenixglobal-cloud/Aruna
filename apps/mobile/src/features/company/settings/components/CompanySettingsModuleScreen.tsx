import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { useTheme } from '@/theme';
import { getSettingsModule } from '../utils/settings-modules';
import type { CompanySettingsModuleId, SettingsFeature } from '../types/settings.types';

export function CompanySettingsModuleScreen({ moduleId }: { moduleId: Exclude<CompanySettingsModuleId, 'team-access'> }) {
  const { palette, tokens } = useTheme();
  const module = getSettingsModule(moduleId);
  const [selectedFeature, setSelectedFeature] = useState<SettingsFeature | null>(null);

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title={module.title} subtitle="Pengaturan · Company" onBack={() => router.replace('/dashboard/company/pengaturan' as any)} backAccessibilityLabel="Kembali ke Pengaturan Company" />
    <ScrollView contentContainerStyle={styles.content}>
      <View style={[styles.hero, { borderColor: tokens.borderSoft, backgroundColor: tokens.surface }]}>
        <View style={[styles.heroIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: module.icon as any, android: 'settings', web: 'settings' }} size={19} tintColor={palette.primary} /></View>
        <View style={styles.heroCopy}><Text style={[styles.heroTitle, { color: tokens.foreground }]}>{module.title}</Text><Text style={[styles.heroDescription, { color: tokens.textSoft }]}>{module.description}</Text></View>
      </View>
      <View style={styles.metrics}>
        <SummaryMetricCard label="Area Pengaturan" value={module.features.length} icon="layers" accentColor={palette.primary} />
        <SummaryMetricCard label="Cakupan" value="Company" icon="briefcase" accentColor={palette.info} />
        <SummaryMetricCard label="Submenu" value={module.features.length} icon="grid" accentColor={palette.success} />
        <SummaryMetricCard label="Status" value="Tersedia" icon="checkmark.circle" accentColor={palette.primary} />
      </View>
      <View style={styles.sectionHeading}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Area {module.title}</Text><Text style={[styles.sectionHint, { color: tokens.textSoft }]}>Pilih bagian untuk melihat cakupan pengaturannya.</Text></View>
      <View style={styles.featureList}>{module.features.map((feature, index) => <Pressable key={feature.id} accessibilityRole="button" onPress={() => setSelectedFeature(feature)} style={({ pressed }) => [styles.featurePressable, pressed && { opacity: 0.8 }]}>
        <AppCard padding={10} radius={8} style={styles.featureCard}>
          <View style={[styles.featureIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: feature.icon as any, android: 'settings', web: 'settings' }} size={16} tintColor={palette.primary} /></View>
          <View style={styles.featureCopy}><Text style={[styles.featureTitle, { color: tokens.foreground }]}>{String(index + 1).padStart(2, '0')} · {feature.title}</Text><Text numberOfLines={2} style={[styles.featureDescription, { color: tokens.textSoft }]}>{feature.description}</Text></View>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={15} tintColor={tokens.textSoft} />
        </AppCard>
      </Pressable>)}</View>
      <AppCard padding={11} radius={8} tone="soft" style={styles.infoCard}><SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={15} tintColor={palette.primary} /><Text style={[styles.infoText, { color: tokens.textSoft }]}>Susunan menu mengikuti versi web. Koneksi API untuk area ini akan dilengkapi bertahap.</Text></AppCard>
    </ScrollView>
    <AppBottomSheet visible={Boolean(selectedFeature)} onClose={() => setSelectedFeature(null)} title={selectedFeature?.title} subtitle={selectedFeature?.description} scrollable>
      <View style={styles.sheetBody}>
        <Text style={[styles.sheetSectionTitle, { color: tokens.foreground }]}>Yang dikelola</Text>
        {selectedFeature?.details.map((detail, index) => <View key={`${detail}-${index}`} style={[styles.detailRow, { borderColor: tokens.borderSoft }]}><View style={[styles.detailNumber, { backgroundColor: tokens.primarySoft }]}><Text style={{ color: palette.primary, fontSize: 9, fontWeight: '900' }}>{index + 1}</Text></View><Text style={[styles.detailText, { color: tokens.textSoft }]}>{detail}</Text></View>)}
        <Text style={[styles.sheetNote, { color: tokens.textSoft }]}>Ruang kerja mobile disiapkan mengikuti alur pengaturan company pada web.</Text>
      </View>
      <AppButton title="Tutup" variant="secondary" size="small" fullWidth onPress={() => setSelectedFeature(null)} />
    </AppBottomSheet>
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { padding: 12, paddingBottom: 24, gap: 10 }, hero: { minHeight: 69, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 9 }, heroIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, heroCopy: { flex: 1, gap: 3 }, heroTitle: { fontSize: 12, fontWeight: '900' }, heroDescription: { fontSize: 9, lineHeight: 14 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, sectionHeading: { gap: 3, marginTop: 3 }, sectionTitle: { fontSize: 12, fontWeight: '900' }, sectionHint: { fontSize: 9 }, featureList: { gap: 7 }, featurePressable: { width: '100%' }, featureCard: { minHeight: 63, flexDirection: 'row', alignItems: 'center', gap: 9 }, featureIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, featureCopy: { flex: 1, minWidth: 0, gap: 3 }, featureTitle: { fontSize: 9, fontWeight: '800' }, featureDescription: { fontSize: 8, lineHeight: 12 }, infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, infoText: { flex: 1, fontSize: 8, lineHeight: 13 }, sheetBody: { gap: 9, paddingBottom: 12 }, sheetSectionTitle: { fontSize: 11, fontWeight: '900' }, detailRow: { minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth }, detailNumber: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, detailText: { flex: 1, fontSize: 9, lineHeight: 14 }, sheetNote: { fontSize: 8, lineHeight: 13, marginTop: 4 } });
