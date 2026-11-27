//==================================================================
//apps\mobile\src\features\company\employee\EmployeeCenterScreen.tsx
//==================================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppIconButton } from '@/components/ui/buttons/AppIconButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { useAuth } from '@/contexts/auth-context';
import { hasUserRoleInScope } from '@/lib/api';
import { useTheme } from '@/theme';
import { EmployeeFeatureLayout } from './components/EmployeeFeatureLayout';
import { useEmployeeOverviewSummary } from './hooks/useEmployeeOverviewSummary';

export type EmployeeSection = 'overview' | 'attendance' | 'requests' | 'schedule' | 'history' | 'report';

const SECTIONS: Record<EmployeeSection, { title: string; icon: string }> = {
  overview: { title: 'Employee', icon: 'person.2' },
  attendance: { title: 'Absensi', icon: 'clock' },
  requests: { title: 'Pengajuan', icon: 'doc.text' },
  schedule: { title: 'Jadwal Shift', icon: 'calendar' },
  history: { title: 'Riwayat Aktivitas', icon: 'clock.arrow.circlepath' },
  report: { title: 'Laporan Kerja', icon: 'chart.bar.doc.horizontal' },
};

const SHORTCUTS: Array<{ section: Exclude<EmployeeSection, 'overview'>; caption: string }> = [
  { section: 'attendance', caption: 'Status dan catatan kehadiran' },
  { section: 'requests', caption: 'Izin, cuti, dan lembur' },
  { section: 'schedule', caption: 'Shift dan jadwal kerja' },
  { section: 'history', caption: 'Riwayat aktivitas kerja' },
  { section: 'report', caption: 'Laporan progres pekerjaan' },
];

const SAMPLE_ROWS: Partial<Record<Exclude<EmployeeSection, 'overview'>, Array<{ title: string; detail: string; status: string }>>> = {
  schedule: [
    { title: 'Shift hari ini', detail: 'Jadwal kerja reguler.', status: '08:00–17:00' },
    { title: 'Shift berikutnya', detail: 'Jadwal mendatang mengikuti data perusahaan.', status: 'Besok' },
  ],
  history: [
    { title: 'Aktivitas kerja', detail: 'Riwayat aktivitas akan ditampilkan di sini.', status: 'Terbaru' },
    { title: 'Catatan kehadiran', detail: 'Riwayat absensi periode sebelumnya.', status: 'Riwayat' },
  ],
  report: [
    { title: 'Laporan mingguan', detail: 'Ringkasan progres pekerjaan mingguan.', status: 'Belum tersedia' },
    { title: 'Laporan bulanan', detail: 'Laporan dan evaluasi periode berjalan.', status: 'Belum tersedia' },
  ],
};

export function EmployeeCenterScreen({ section }: { section: EmployeeSection }) {
  const { token, user, refreshUser } = useAuth();
  const { palette, tokens } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const summary = useEmployeeOverviewSummary();
  const isCompanyStaff = hasUserRoleInScope(user, 'staff', 'company');
  const copy = SECTIONS[section];

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refreshUser(), summary.reload()]);
      setLastUpdated(new Date());
    } finally { setRefreshing(false); }
  }, [refreshUser, summary.reload]);
  useEffect(() => { setLastUpdated(new Date()); }, [section]);
  const updatedLabel = useMemo(() => lastUpdated.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), [lastUpdated]);

  if (!token || !user) return <Redirect href="/login" />;
  if (!isCompanyStaff) return <Redirect href={(user.company_id || user.company_uuid) ? '/dashboard' : '/products'} />;

  return <EmployeeFeatureLayout
    title={copy.title}
    subtitle="Ruang kerja karyawan"
    showBack={section !== 'overview'}
    refreshing={refreshing}
    onRefresh={() => void refresh()}
    contentStyle={styles.content}
    headerTrailing={<AppIconButton label="Muat ulang" hint="Muat ulang ringkasan employee" size="small" variant="ghost" onPress={() => void refresh()}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={18} tintColor={palette.primary} /></AppIconButton>}
    showMarketplaceFooter={section === 'overview'}
  >
    {section === 'overview' ? <>
      <View style={styles.metricGrid}>
        <SummaryMetricCard label="Status absensi" value={summary.loading ? 'Memuat…' : summary.attendanceStatus} icon="clock" accentColor={palette.warning} />
        <SummaryMetricCard label="Hari tercatat" value={summary.loading ? '…' : summary.attendanceDays} icon="calendar" accentColor={palette.primary} />
        <SummaryMetricCard label="Pengajuan menunggu" value={summary.loading ? '…' : summary.pendingRequests} icon="calendar.check" accentColor={palette.warning} />
        <SummaryMetricCard label="Pengajuan disetujui" value={summary.loading ? '…' : summary.approvedRequests} icon="checkmark.circle" accentColor={palette.success} />
      </View>
      <View style={styles.sectionHead}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Akses cepat</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Pilih aktivitas employee yang ingin dibuka.</Text></View>
      <View style={styles.shortcuts}>{SHORTCUTS.map((item) => <Shortcut key={item.section} section={item.section} caption={item.caption} />)}</View>
      <View style={[styles.updated, { borderColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'clock', android: 'schedule', web: 'schedule' }} size={13} tintColor={tokens.textSoft} /><Text style={[styles.updatedText, { color: tokens.textSoft }]}>Ringkasan diperbarui {updatedLabel}</Text></View>
    </> : <>
      <View style={[styles.note, { backgroundColor: tokens.primarySoft, borderColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={16} tintColor={palette.primary} /><Text style={[styles.noteText, { color: tokens.foreground }]}>Data {copy.title.toLocaleLowerCase('id-ID')} sedang disiapkan untuk terhubung ke API.</Text></View>
      {(SAMPLE_ROWS[section] ?? []).map((row, index) => <AppCard key={`${section}-${index}`} padding={13} radius={7} style={styles.sampleCard}>
        <View style={[styles.sampleIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: copy.icon as any, android: 'description', web: 'description' }} size={17} tintColor={palette.primary} /></View>
        <View style={styles.sampleCopy}><Text style={[styles.sampleTitle, { color: tokens.foreground }]}>{row.title}</Text><Text style={[styles.sampleDetail, { color: tokens.textSoft }]}>{row.detail}</Text></View>
        <View style={[styles.statusPill, { backgroundColor: tokens.surfaceSoft }]}><Text numberOfLines={1} style={[styles.statusText, { color: palette.primary }]}>{row.status}</Text></View>
      </AppCard>)}
    </>}
  </EmployeeFeatureLayout>;
}

function Shortcut({ section, caption }: { section: Exclude<EmployeeSection, 'overview'>; caption: string }) {
  const { palette, tokens } = useTheme();
  const item = SECTIONS[section];
  return <Pressable accessibilityRole="button" onPress={() => router.push(`/dashboard/employee/${section}` as any)} style={({ pressed }) => [styles.shortcut, { backgroundColor: pressed ? tokens.surfaceSoft : tokens.surface, borderColor: tokens.borderSoft }]}>
    <View style={[styles.shortcutIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: item.icon as any, android: 'work', web: 'work' }} size={17} tintColor={palette.primary} /></View>
    <View style={styles.shortcutCopy}><Text style={[styles.shortcutTitle, { color: tokens.foreground }]}>{item.title}</Text><Text numberOfLines={1} style={[styles.shortcutCaption, { color: tokens.textSoft }]}>{caption}</Text></View>
    <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} />
  </Pressable>;
}

const styles = StyleSheet.create({
  content: { padding: 13, paddingBottom: 24, gap: 10 },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sectionHead: { gap: 3, marginTop: 5 }, sectionTitle: { fontSize: 13, fontWeight: '800' }, sectionCaption: { fontSize: 10, lineHeight: 15 }, shortcuts: { gap: 7 }, shortcut: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 11 }, shortcutIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 10 }, shortcutCopy: { flex: 1, minWidth: 0, gap: 2 }, shortcutTitle: { fontSize: 11, fontWeight: '700' }, shortcutCaption: { fontSize: 9 }, updated: { minHeight: 30, flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: StyleSheet.hairlineWidth, marginTop: 3, paddingTop: 8 }, updatedText: { fontSize: 9 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderWidth: StyleSheet.hairlineWidth, padding: 11, borderRadius: 10 }, noteText: { flex: 1, fontSize: 10, lineHeight: 15 }, sampleCard: { flexDirection: 'row', alignItems: 'center', gap: 9 }, sampleIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, sampleCopy: { flex: 1, minWidth: 0, gap: 3 }, sampleTitle: { fontSize: 11, fontWeight: '800' }, sampleDetail: { fontSize: 9, lineHeight: 14 }, statusPill: { maxWidth: 100, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 5 }, statusText: { fontSize: 8, fontWeight: '800' },
});
