//========================================================================================
//apps\mobile\src\features\company\settings\team-access\components\TeamAccessMemberRow.tsx
//========================================================================================
import { Text, View } from 'react-native';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import type { AppActionMenuItem } from '@/components/ui/buttons/AppActionMenuButton';
import { useTheme } from '@/theme';
import { formatJoinedDate } from '../utils/team-access.utils';
import type { TeamAccessGroup, TeamAccessMember } from '../types/team-access.types';
import { TeamAccessStatusBadge } from './TeamAccessStatusBadge';

export type TeamAccessMemberAction = 'create' | 'edit' | 'toggle' | 'revoke';

type Props = { member: TeamAccessMember; group: TeamAccessGroup; index: number; onAction: (action: TeamAccessMemberAction, member: TeamAccessMember, group: TeamAccessGroup) => void };

export function TeamAccessMemberRow({ member, group, index, onAction }: Props) {
  const { palette, tokens } = useTheme();
  const needsAccess = !member.has_account || !member.has_employee_role;
  const actions: AppActionMenuItem[] = [
    { key: 'detail', label: needsAccess ? 'Berikan Akses' : member.has_access ? 'Edit Akses' : 'Atur Role & Akses', description: needsAccess ? 'Atur role dan izin menu karyawan' : 'Kelola role dan izin menu', icon: { ios: needsAccess ? 'key.fill' : 'pencil', android: needsAccess ? 'key' : 'edit', web: needsAccess ? 'key' : 'edit' }, onPress: () => onAction(needsAccess ? 'create' : 'edit', member, group) },
  ];
  if (!needsAccess) {
    actions.push({ key: 'toggle', label: member.status_aktif === 1 ? 'Nonaktifkan Akun' : 'Aktifkan Akun', description: 'Ubah status akses akun karyawan', icon: member.status_aktif === 1 ? { ios: 'pause.fill', android: 'pause', web: 'pause' } : { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }, onPress: () => onAction('toggle', member, group) });
    actions.push({ key: 'revoke', label: 'Cabut Akses', description: 'Hapus akses akun ke company', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, danger: true, onPress: () => onAction('revoke', member, group) });
  }
  const initials = member.nama.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'A';

  return <View style={{ minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomColor: tokens.borderSoft, borderBottomWidth: 0.5, paddingVertical: 7 }}>
    <Text style={{ width: 20, color: tokens.textSoft, fontSize: 8, textAlign: 'center' }}>{index}.</Text>
    <View style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: tokens.primarySoft }}><Text style={{ color: palette.primary, fontSize: 9, fontWeight: '900' }}>{initials}</Text></View>
    <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text numberOfLines={1} style={{ flex: 1, color: tokens.foreground, fontSize: 10, fontWeight: '800' }}>{member.nama}</Text><TeamAccessStatusBadge member={member} /></View>
      <Text numberOfLines={1} style={{ color: tokens.textSoft, fontSize: 8 }}>{member.jabatan_name || 'Belum ada jabatan'} · {member.email || 'Email belum tersedia'}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
        {member.role_assignments?.length ? member.role_assignments.map((role, roleIndex) => <View key={`${role.kind ?? 'role'}-${role.id ?? role.name}-${roleIndex}`} style={{ borderColor: tokens.borderSoft, borderWidth: 0.5, borderRadius: 99, backgroundColor: tokens.surfaceSoft, paddingHorizontal: 6, paddingVertical: 2 }}>
          <Text style={{ color: tokens.textSoft, fontSize: 7, fontWeight: '800' }}>{role.name}{role.scope_code ? ` · ${role.scope_code}` : ''}</Text>
        </View>) : <Text style={{ color: tokens.textMuted, fontSize: 7 }}>Belum ada role</Text>}
      </View>
      <Text numberOfLines={1} style={{ color: tokens.textMuted, fontSize: 7 }}>{member.no_hp || 'No. HP —'} · Masuk {formatJoinedDate(member.created_at)}</Text>
    </View>
    <AppActionMenuButton title="Pengguna & Akses" subtitle={member.nama} accessibilityLabel={`Aksi akses ${member.nama}`} items={actions} />
  </View>;
}
