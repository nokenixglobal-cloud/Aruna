import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { ApprovalConfigCard, ApprovalConfigEditor, ApprovalModuleLayout, ApprovalRequestCard } from '../components';
import { useApprovalCenterData, type ApprovalCenterSection } from '../hooks';
import type { ApprovalRequest } from '../types/approval.types';
import { buildApprovalConfigSections, getApprovalConfigDepth } from '../utils/approval-config.utils';

const SECTION_COPY: Record<ApprovalCenterSection, { title: string; subtitle: string }> = {
  overview: { title: 'Pusat Persetujuan', subtitle: 'Pantau pengajuan dan proses persetujuan perusahaan.' },
  'approval-config': { title: 'Konfigurasi Approval', subtitle: 'Atur cakupan dan tahapan persetujuan perusahaan.' },
  'approval-rules': { title: 'Aturan Approval', subtitle: 'Tinjau menu dan aturan workflow yang berlaku.' },
  workflow: { title: 'Workflow Approval', subtitle: 'Lihat semua pengajuan dan pantau tahapan persetujuannya.' },
};

const FILTERS: Array<{ label: string; value: string }> = [
  { label: 'Semua', value: 'ALL' }, { label: 'Menunggu', value: 'PENDING' }, { label: 'Disetujui', value: 'APPROVED' }, { label: 'Ditolak', value: 'REJECTED' },
];

type WorkflowListItem = { request: ApprovalRequest; source: 'inbox' | 'engine' };

export function ApprovalCenterScreen({ section }: { section: ApprovalCenterSection }) {
  const { token, user } = useAuth();
  const { palette, tokens } = useTheme();
  const [filter, setFilter] = useState<string>(section === 'overview' ? 'PENDING' : 'ALL');
  const [expandedScopes, setExpandedScopes] = useState<string[]>([]);
  const company = user?.company as Record<string, unknown> | undefined;
  const companyId = String(user?.company_id || user?.company_uuid || company?.id || '');
  const workspace = useApprovalCenterData({ section, token, companyId });
  const copy = SECTION_COPY[section];
  const workflowItems: WorkflowListItem[] = [
    ...workspace.inboxRequests.map((request) => ({ request, source: 'inbox' as const })),
    ...workspace.workflowRequests.map((request) => ({ request, source: 'engine' as const })),
  ].sort((a, b) => new Date(b.request.created_at).getTime() - new Date(a.request.created_at).getTime());
  const selectedWorkflowRequests = workflowItems.map((item) => item.request);
  const counts = {
    pending: section === 'workflow' ? selectedWorkflowRequests.filter((item) => item.status === 'PENDING').length : workspace.stats?.pending ?? workspace.requests.filter((item) => item.status === 'PENDING').length,
    approved: section === 'workflow' ? selectedWorkflowRequests.filter((item) => item.status === 'APPROVED').length : workspace.stats?.approved ?? workspace.requests.filter((item) => item.status === 'APPROVED').length,
    rejected: section === 'workflow' ? selectedWorkflowRequests.filter((item) => item.status === 'REJECTED').length : workspace.stats?.rejected ?? workspace.requests.filter((item) => item.status === 'REJECTED').length,
    total: section === 'workflow' ? selectedWorkflowRequests.length : workspace.stats?.total ?? workspace.requests.length,
  };
  const visibleRequests = section === 'overview'
    ? workspace.requests.filter((item) => item.status === 'PENDING').map((request) => ({ request, source: 'inbox' as const }))
    : section === 'workflow' && filter !== 'ALL'
      ? workflowItems.filter((item) => item.request.status === filter)
      : section === 'workflow' ? workflowItems : workspace.requests.map((request) => ({ request, source: 'inbox' as const }));
  const requestError = section === 'workflow'
    ? (workspace.inboxError && workspace.workflowError
      ? `${workspace.inboxError} ${workspace.workflowError}`
      : !workflowItems.length ? workspace.inboxError || workspace.workflowError : '')
    : workspace.error;
  const configSections = buildApprovalConfigSections(workspace.configs);
  const configScopeIds = configSections.map((group) => group.id).join('|');
  const configCount = workspace.configs.length;
  const activeConfigCount = workspace.configs.filter((item) => item.need_approval).length;
  const configuredCount = workspace.configs.filter((item) => item.configured).length;
  const unitCount = new Set(workspace.configs.flatMap((item) => item.units ?? []).map((unit) => unit.unit_uuid)).size;
  const openSection = (next: ApprovalCenterSection) => router.push(`/dashboard/company/approvals-center${next === 'overview' ? '' : `/${next}`}` as any);
  const toggleScope = (scopeId: string) => setExpandedScopes((current) => current.includes(scopeId) ? current.filter((id) => id !== scopeId) : [...current, scopeId]);
  useEffect(() => {
    const onlySection = configSections.length === 1 ? configSections[0] : undefined;
    if (section === 'approval-config' && onlySection) setExpandedScopes([onlySection.id]);
  }, [section, configScopeIds]);
  const refreshButton = <Pressable accessibilityRole="button" accessibilityLabel="Muat ulang" onPress={() => void workspace.load(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={18} tintColor={palette.primary} /></Pressable>;

  return <ApprovalModuleLayout title={copy.title} subtitle={copy.subtitle} backToHome={section === 'overview'} refreshing={workspace.refreshing} onRefresh={() => void workspace.load(true)} trailing={refreshButton}>
    {(section === 'overview' || section === 'workflow') && <>
      {section === 'overview' && <>
        <View style={styles.statsGrid}>
          <SummaryMetricCard label="Menunggu" value={counts.pending} icon="clock" accentColor={palette.warning} />
          <SummaryMetricCard label="Disetujui" value={counts.approved} icon="checkmark.circle" accentColor={palette.success} />
          <SummaryMetricCard label="Ditolak" value={counts.rejected} icon="xmark.circle" accentColor={palette.danger} />
          <SummaryMetricCard label="Pengajuan" value={counts.total} icon="doc.text" accentColor={palette.primary} />
        </View>
        <View style={styles.shortcuts}>
          <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Kelola approval</Text>
          <Text style={[styles.sectionHint, { color: tokens.textSoft }]}>Pilih bagian yang ingin dibuka.</Text>
          <Shortcut label="Konfigurasi Approval" caption="Cakupan dan tahapan approval" icon="slider.horizontal.3" onPress={() => openSection('approval-config')} />
          <Shortcut label="Aturan Approval" caption="Ringkasan aturan per menu dan unit" icon="list.bullet.clipboard" onPress={() => openSection('approval-rules')} />
          <Shortcut label="Workflow Approval" caption="Daftar pengajuan dan tindak lanjut" icon="arrow.triangle.branch" onPress={() => openSection('workflow')} />
        </View>
      </>}
      {section === 'workflow' && <>
        <View style={styles.statsGrid}>
          <SummaryMetricCard label="Menunggu" value={counts.pending} icon="clock" accentColor={palette.warning} />
          <SummaryMetricCard label="Disetujui" value={counts.approved} icon="checkmark.circle" accentColor={palette.success} />
          <SummaryMetricCard label="Ditolak" value={counts.rejected} icon="xmark.circle" accentColor={palette.danger} />
          <SummaryMetricCard label="Pengajuan" value={counts.total} icon="doc.text" accentColor={palette.primary} />
        </View>
        <AppFilterTabs options={FILTERS} value={filter} onValueChange={setFilter} accessibilityLabel="Filter status workflow" />
      </>}
      <View style={styles.sectionHeading}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{section === 'overview' ? 'Perlu ditinjau' : 'Daftar pengajuan'}</Text><Text style={[styles.sectionHint, { color: tokens.textSoft }]}>{section === 'overview' ? 'Pengajuan terbaru yang menunggu keputusan.' : 'Semua pengajuan perusahaan, sesuai status yang dipilih.'}</Text></View>
      {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.sectionHint, { color: tokens.textSoft }]}>Memuat pengajuan…</Text></View>
        : requestError ? <AppEmptyState title="Pengajuan tidak dapat dimuat" description={requestError} actionLabel="Coba lagi" onAction={() => void workspace.load(true)} />
          : visibleRequests.length ? <View style={styles.requestList}>{visibleRequests.map((item) => <ApprovalRequestCard key={`${item.source}:${item.request.id}`} request={item.request} onPress={() => router.push(`/dashboard/company/approvals-center/workflow/${encodeURIComponent(item.request.id)}?source=${item.source}` as any)} />)}</View>
            : <AppEmptyState title="Belum ada pengajuan" description={section === 'overview' ? 'Pengajuan baru yang menunggu keputusan akan muncul di sini.' : filter === 'ALL' ? 'Belum ada pengajuan approval yang masuk.' : 'Tidak ada pengajuan pada status yang dipilih.'} icon={{ ios: 'checkmark.circle', android: 'task_alt', web: 'task_alt' }} />}
    </>}

    {(section === 'approval-config' || section === 'approval-rules') && <>
      <View style={styles.statsGrid}>
        <SummaryMetricCard label="Menu Approval" value={configCount} icon="layers" accentColor={palette.primary} />
        <SummaryMetricCard label="Approval Aktif" value={activeConfigCount} icon="checkmark.circle" accentColor={palette.success} />
        <SummaryMetricCard label="Terkonfigurasi" value={configuredCount} icon="network" accentColor={palette.warning} />
        <SummaryMetricCard label={section === 'approval-config' ? 'Role Approver' : 'Unit Usaha'} value={section === 'approval-config' ? new Set(workspace.configs.flatMap((item) => item.company_roles ?? []).map((role) => role.id)).size : unitCount} icon={section === 'approval-config' ? 'users' : 'briefcase'} accentColor={palette.primary} />
      </View>
      <AppCard padding={10} radius={8} style={styles.notice}>
        <View style={[styles.noticeIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={15} tintColor={palette.primary} /></View>
        <Text style={[styles.noticeText, { color: tokens.textSoft }]}>{section === 'approval-config' ? 'Perubahan konfigurasi mengikuti aturan backend company.' : 'Aturan berikut diambil dari konfigurasi approval company dan unit.'}</Text>
      </AppCard>
      {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.sectionHint, { color: tokens.textSoft }]}>Memuat konfigurasi…</Text></View>
        : workspace.error ? <AppEmptyState title="Konfigurasi tidak dapat dimuat" description={workspace.error} actionLabel="Coba lagi" onAction={() => void workspace.load(true)} />
          : configSections.length ? <View style={styles.requestList}>{configSections.map((group) => {
            const expanded = expandedScopes.includes(group.id);
            const eligibleConfigs = group.configs.filter((item) => item.support_approval !== false);
            return <View key={group.id} style={styles.scopeGroup}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => toggleScope(group.id)} style={[styles.scopeHeading, { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}>
                <SymbolView name={{ ios: expanded ? 'chevron.down' : 'chevron.right', android: expanded ? 'expand_more' : 'chevron_right', web: expanded ? 'expand_more' : 'chevron_right' }} size={15} tintColor={tokens.textSoft} />
                <View style={[styles.scopeIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: group.scope === 'COMPANY' ? 'building.2' : 'briefcase', android: group.scope === 'COMPANY' ? 'business' : 'work', web: group.scope === 'COMPANY' ? 'business' : 'work' }} size={15} tintColor={palette.primary} /></View>
                <View style={styles.configCopy}><Text numberOfLines={1} style={[styles.scopeTitle, { color: tokens.foreground }]}>{group.title}</Text><Text style={[styles.sectionHint, { color: tokens.textSoft }]}>{group.subtitle} · {eligibleConfigs.length} menu</Text></View>
                <View style={[styles.scopeCount, { backgroundColor: tokens.primarySoft }]}><Text style={{ color: palette.primary, fontSize: 8, fontWeight: '900' }}>{eligibleConfigs.filter((item) => item.need_approval).length} aktif</Text></View>
              </Pressable>
              {expanded && <View style={styles.requestList}>{eligibleConfigs.map((item) => <View key={`${group.id}:${item.menu_id}`} style={{ marginLeft: Math.min(getApprovalConfigDepth(item, eligibleConfigs), 3) * 8 }}>
                {section === 'approval-config'
                  ? <ApprovalConfigEditor config={item} roles={item.company_roles ?? []} token={token || ''} companyId={companyId} onSaved={() => void workspace.load(true)} />
                  : <ApprovalConfigCard config={item} />}
              </View>)}</View>}
            </View>;
          })}</View>
            : <AppEmptyState title="Belum ada aturan approval" description="Konfigurasi akan muncul setelah company memiliki menu yang mendukung workflow approval." />}
    </>}
  </ApprovalModuleLayout>;
}

function Shortcut({ label, caption, icon, onPress }: { label: string; caption: string; icon: string; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.shortcut, { borderColor: tokens.borderSoft, backgroundColor: pressed ? tokens.surfaceSoft : tokens.surface }]}><View style={[styles.shortcutIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: icon as any, android: 'settings', web: 'settings' }} size={16} tintColor={palette.primary} /></View><View style={styles.shortcutCopy}><Text style={[styles.shortcutTitle, { color: tokens.foreground }]}>{label}</Text><Text style={[styles.shortcutCaption, { color: tokens.textSoft }]}>{caption}</Text></View><SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} /></Pressable>;
}

const styles = StyleSheet.create({
  refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, shortcuts: { gap: 7, marginTop: 2 }, sectionHeading: { gap: 4, marginTop: 3 }, sectionTitle: { fontSize: 12, fontWeight: '900' }, sectionHint: { fontSize: 9, lineHeight: 14 }, shortcut: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 9, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8 }, shortcutIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, shortcutCopy: { flex: 1, gap: 2 }, shortcutTitle: { fontSize: 9, fontWeight: '800' }, shortcutCaption: { fontSize: 8 }, loading: { minHeight: 100, alignItems: 'center', justifyContent: 'center', gap: 7 }, requestList: { gap: 7 }, scopeGroup: { gap: 7 }, scopeHeading: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8 }, scopeIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, scopeTitle: { fontSize: 10, fontWeight: '900' }, scopeCount: { borderRadius: 99, paddingHorizontal: 7, paddingVertical: 4 }, notice: { minHeight: 42, flexDirection: 'row', gap: 8 }, noticeIcon: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, noticeText: { flex: 1, fontSize: 8, lineHeight: 13 },
});
