import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { FinanceSettingsLayout } from '../../shared/components/FinanceSettingsLayout';
import { AccountingPeriodRow } from '../components';
import { useAccountingPeriods } from '../hooks/useAccountingPeriods';

export function AccountingPeriodsScreen() {
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [closeTarget, setCloseTarget] = useState<{ id: string; label: string } | null>(null);
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useAccountingPeriods(token);
  const closedCount = workspace.periods.filter((period) => period.status === 'closed').length;

  const confirmGenerate = () => {
    if (workspace.activePeriod || workspace.busyAction || workspace.error) return;
    setGenerateDialogOpen(true);
  };

  const runGenerate = async () => {
    try {
      await workspace.generate();
      setGenerateDialogOpen(false);
    } catch {
      setGenerateDialogOpen(false);
    }
  };

  const confirmClose = (periodId: string, label: string) => {
    setCloseTarget({ id: periodId, label });
  };

  const runClose = async () => {
    if (!closeTarget) return;
    try {
      await workspace.close(closeTarget.id);
      setCloseTarget(null);
    } catch {
      setCloseTarget(null);
    }
  };

  return <FinanceSettingsLayout title="Periode Akuntansi" subtitle="Kelola tahun anggaran, periode aktif, dan proses tutup buku." backToHome onRefresh={() => void workspace.reload(true)} refreshing={workspace.refreshing} stickyFooter={<>
    <AppStickyActionCard style={styles.stickyAction}>
    <View style={[styles.actionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.actionCopy}><Text style={[styles.actionTitle, { color: tokens.foreground }]}>Tahun Anggaran</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{workspace.activePeriod ? 'Periode aktif masih terbuka' : 'Siapkan periode baru'}</Text></View>
    <AppButton accessibilityLabel="Generate tahun anggaran baru" size="small" disabled={workspace.loading || Boolean(workspace.error) || Boolean(workspace.activePeriod) || Boolean(workspace.busyAction)} loading={workspace.busyAction === 'generate'} onPress={confirmGenerate} style={styles.generateButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Generate</Text></View></AppButton>
    </AppStickyActionCard>
    <AppConfirmDialog
      visible={generateDialogOpen}
      title="Generate tahun anggaran?"
      description="Sistem akan membuat periode baru dan menyimpan periode lama sebagai histori."
      confirmLabel="Generate"
      icon="calendar"
      busy={workspace.busyAction === 'generate'}
      onClose={() => { if (workspace.busyAction !== 'generate') setGenerateDialogOpen(false); }}
      onConfirm={() => void runGenerate()}
    />
  </>}>
    <View style={styles.metrics}>
      <SummaryMetricCard label="Periode aktif" value={workspace.activePeriod?.year ?? '—'} icon="calendar.check" accentColor={palette.success} />
      <SummaryMetricCard label="Histori ditutup" value={closedCount} icon="shield" accentColor={tokens.textSoft} />
    </View>
    <View style={styles.listHeading}>
      <View style={[styles.listIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'list.bullet.rectangle', android: 'view_list', web: 'view_list' }} size={15} tintColor={palette.primary} /></View>
      <View style={styles.actionCopy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>Daftar Periode</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{workspace.periods.length} periode tercatat</Text></View>
    </View>
    {workspace.error ? <AppCard padding={10} radius={8} tone="soft" style={styles.errorCard}><Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text><AppButton title="Coba lagi" variant="outline" size="small" onPress={() => void workspace.reload()} style={styles.retryButton} /></AppCard> : null}
    {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat periode akuntansi…</Text></View> : workspace.periods.length ? <>
      <View style={styles.periodList}>{workspace.periods.map((period) => <AccountingPeriodRow key={period.id} period={period} activePeriod={workspace.activePeriod} busy={workspace.busyAction === period.id} onClose={() => confirmClose(period.id, period.label || `${period.month}/${period.year}`)} />)}</View>
      <AppCard padding={10} radius={9} tone="soft"><Text style={[styles.footnote, { color: tokens.textSoft }]}>Periode yang ditutup bersifat final. Transaksi dan anggaran pada periode tersebut akan terkunci.</Text></AppCard>
    </> : !workspace.error ? <AppEmptyState title="Belum ada periode akuntansi" description="Gunakan tombol Generate di bagian bawah untuk membuat tahun anggaran pertama." icon={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} /> : null}
    <AppConfirmDialog
      visible={Boolean(closeTarget)}
      title={`Tutup buku ${closeTarget?.label ?? ''}?`}
      description="Transaksi dan anggaran pada periode ini akan dikunci."
      confirmLabel="Tutup Buku"
      tone="danger"
      icon="pause"
      busy={Boolean(closeTarget && workspace.busyAction === closeTarget.id)}
      onClose={() => { if (!workspace.busyAction) setCloseTarget(null); }}
      onConfirm={() => void runClose()}
    />
  </FinanceSettingsLayout>;
}

const styles = StyleSheet.create({ stickyAction: { gap: 7, paddingHorizontal: 8 }, actionIcon: { width: 33, height: 33, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, actionCopy: { flex: 1, minWidth: 0, gap: 2 }, actionTitle: { fontSize: 9, fontWeight: '800' }, caption: { fontSize: 8 }, generateButton: { minHeight: 35, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 8, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, listHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 }, listIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, listTitle: { fontSize: 10, fontWeight: '800' }, periodList: { gap: 7 }, loading: { minHeight: 110, alignItems: 'center', justifyContent: 'center', gap: 7 }, error: { fontSize: 9, lineHeight: 14 }, errorCard: { alignItems: 'flex-start', gap: 7 }, retryButton: { minHeight: 32 }, footnote: { fontSize: 8, lineHeight: 12 } });
