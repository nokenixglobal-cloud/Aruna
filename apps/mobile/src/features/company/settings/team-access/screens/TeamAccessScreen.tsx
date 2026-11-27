//=====================================================================================
//apps\mobile\src\features\company\settings\team-access\services\team-access.service.ts
//=====================================================================================
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useTheme } from '@/theme';
import { CompanyProfilePageFrame } from '@/features/company/company-profile/components/CompanyProfilePageFrame';
import { getAccessLabel, getApprovedGroups } from '../utils/team-access.utils';
import { useTeamAccess } from '../hooks/useTeamAccess';
import { TeamAccessGroupCard } from '../components/TeamAccessGroupCard';
import { TeamAccessFormSheet } from '../components/TeamAccessFormSheet';
import type { TeamAccessGroup, TeamAccessMember, TeamAccessPermissionConfig } from '../types/team-access.types';
import type { TeamAccessMemberAction } from '../components/TeamAccessMemberRow';

type PendingAction = { action: 'toggle' | 'revoke'; member: TeamAccessMember; group: TeamAccessGroup } | null;
type Notice = { title: string; description: string } | null;

export function TeamAccessScreen() {
  const { palette, tokens } = useTheme();
  const access = useTeamAccess();
  const [pending, setPending] = useState<PendingAction>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const groups = useMemo(() => getApprovedGroups(access.groups), [access.groups]);
  const members = useMemo(() => groups.flatMap((group) => group.members), [groups]);
  const activeCount = members.filter((member) => getAccessLabel(member) === 'Aktif').length;
  const needsSetup = members.filter((member) => !member.has_account || !member.has_employee_role || !member.has_access).length;
  const unitCount = groups.filter((group) => group.placement_type === 'unit').length;

  const handleMemberAction = (action: TeamAccessMemberAction, member: TeamAccessMember, group: TeamAccessGroup) => {
    access.clearActionError();
    if (action === 'create' || action === 'edit') {
      void access.openAccessSheet(member, group, action);
      return;
    }
    setPending({ action, member, group });
  };

  const confirmAction = async () => {
    if (!pending) return;
    const { action, member } = pending;
    setActionBusy(true);
    try {
      const succeeded = await access.runMemberAction(action, member);
      setPending(null);
      if (succeeded) setNotice({
        title: action === 'revoke' ? 'Akses Dicabut' : member.status_aktif === 1 ? 'Akun Dinonaktifkan' : 'Akun Diaktifkan',
        description: action === 'revoke' ? `Akses ${member.nama} sudah dicabut.` : `Status akun ${member.nama} berhasil diperbarui.`,
      });
    } finally { setActionBusy(false); }
  };

  const submit = async (values: { permissions: TeamAccessPermissionConfig }) => {
    const memberName = access.target?.manpower.nama ?? 'karyawan';
    const saved = await access.submitAccess(values);
    if (saved) setNotice({ title: 'Permintaan Akses Diajukan', description: `Perubahan role dan izin menu untuk ${memberName} dikirim ke Approval Center. Akses baru berlaku setelah disetujui.` });
    return saved;
  };

  return <CompanyProfilePageFrame title="Pengguna & Akses" subtitle="Kelola akun, role, jabatan, dan izin menu Company maupun Unit." onBack={() => router.replace('/dashboard/company/pengaturan' as any)} onRefresh={() => void access.refresh(true)} refreshing={access.refreshing} contentStyle={styles.content}>
      <View style={styles.metrics}>
        <SummaryMetricCard label="Karyawan" value={members.length} icon="users" accentColor={palette.primary} />
        <SummaryMetricCard label="Akses Aktif" value={activeCount} icon="checkmark.circle" accentColor={palette.success} />
        <SummaryMetricCard label="Perlu Diatur" value={needsSetup} icon="exclamationmark.triangle" accentColor={palette.warning} />
        <SummaryMetricCard label="Unit Usaha" value={unitCount} icon="briefcase" accentColor={palette.info} />
      </View>
      <View style={styles.sectionHeading}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Pengguna per Penempatan</Text><Text style={[styles.sectionHint, { color: tokens.textSoft }]}>{members.length} akun karyawan yang telah disetujui.</Text></View>

      {!!access.actionError && <AppCard padding={9} radius={8} tone="soft"><Text style={{ color: palette.danger, fontSize: 9, lineHeight: 14 }}>{access.actionError}</Text></AppCard>}
      {!!access.rolesError && <AppCard padding={9} radius={8} tone="soft"><Text style={{ color: palette.warning, fontSize: 9, lineHeight: 14 }}>Role company belum dapat dimuat: {access.rolesError}</Text></AppCard>}
      {access.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.sectionHint, { color: tokens.textSoft }]}>Memuat pengguna & akses…</Text></View>
        : access.listError ? <AppEmptyState title="Pengguna & akses belum dapat dimuat" description={access.listError} actionLabel="Coba lagi" onAction={() => void access.refresh()} />
          : groups.length ? <View style={styles.groupList}>{groups.map((group) => <TeamAccessGroupCard key={group.id} group={group} onMemberAction={handleMemberAction} />)}</View>
            : <AppEmptyState title="Belum ada karyawan disetujui" description="Akun karyawan akan muncul di sini setelah pengajuan Manpower disetujui." icon={{ ios: 'person.2', android: 'groups', web: 'groups' }} />}
      <AppCard padding={10} radius={8} tone="soft" style={styles.note}>
        <SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={15} tintColor={palette.primary} />
        <Text style={[styles.noteText, { color: tokens.textSoft }]}>Role mengikuti jabatan yang dikonfigurasi di Company Roles. Izin menu ditentukan sesuai penempatan Company atau Unit.</Text>
      </AppCard>
    <TeamAccessFormSheet visible={access.sheetOpen} mode={access.mode} target={access.target} role={access.assignedRole} menus={access.menus} unitGroups={access.unitMenuGroups} menusLoading={access.menusLoading} rolesLoading={access.rolesLoading} loading={access.submitting} menuError={access.menusError} submitError={access.submitError} onClose={access.closeAccessSheet} onSubmit={submit} />
    <AppConfirmDialog visible={Boolean(pending)} title={pending?.action === 'revoke' ? 'Cabut Akses Karyawan?' : pending?.member.status_aktif === 1 ? 'Nonaktifkan Akun?' : 'Aktifkan Akun?'} description={pending?.action === 'revoke' ? `Akses ${pending.member.nama} akan dicabut dari company.` : `Status akun ${pending?.member.nama ?? 'karyawan'} akan diubah.`} confirmLabel={pending?.action === 'revoke' ? 'Cabut Akses' : pending?.member.status_aktif === 1 ? 'Nonaktifkan' : 'Aktifkan'} tone={pending?.action === 'revoke' || pending?.member.status_aktif === 1 ? 'danger' : 'success'} icon={pending?.action === 'revoke' ? 'trash' : pending?.member.status_aktif === 1 ? 'pause' : 'play'} busy={actionBusy} onClose={() => setPending(null)} onConfirm={() => void confirmAction()} />
    <AppConfirmDialog visible={Boolean(notice)} title={notice?.title ?? ''} description={notice?.description ?? ''} confirmLabel="Mengerti" showCancelButton={false} tone="success" icon="checkmark" onClose={() => setNotice(null)} onConfirm={() => setNotice(null)} />
  </CompanyProfilePageFrame>;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 24, gap: 10 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, sectionHeading: { gap: 3, marginTop: 3 }, sectionTitle: { fontSize: 12, fontWeight: '900' }, sectionHint: { fontSize: 8, lineHeight: 13 }, groupList: { gap: 8 }, loading: { minHeight: 130, alignItems: 'center', justifyContent: 'center', gap: 8 }, note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, noteText: { flex: 1, fontSize: 8, lineHeight: 13 },
});
