//========================================================================================
//apps\mobile\src\features\company\settings\team-access\components\TeamAccessGroupCard.tsx
//========================================================================================
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { TeamAccessGroup, TeamAccessMember } from '../types/team-access.types';
import { TeamAccessMemberRow, type TeamAccessMemberAction } from './TeamAccessMemberRow';

type Props = { group: TeamAccessGroup; onMemberAction: (action: TeamAccessMemberAction, member: TeamAccessMember, group: TeamAccessGroup) => void };

export function TeamAccessGroupCard({ group, onMemberAction }: Props) {
  const { palette, tokens } = useTheme();
  const [expanded, setExpanded] = useState(true);
  const companyGroup = group.placement_type === 'company';

  return <AppCard padding={0} radius={9} style={{ overflow: 'hidden' }}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded((value) => !value)} style={{ minHeight: 57, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 8 }}>
      <SymbolView name={{ ios: expanded ? 'chevron.down' : 'chevron.right', android: expanded ? 'expand_more' : 'chevron_right', web: expanded ? 'expand_more' : 'chevron_right' }} size={15} tintColor={tokens.textSoft} />
      <View style={{ width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: tokens.primarySoft }}><SymbolView name={{ ios: companyGroup ? 'building.2' : 'briefcase', android: companyGroup ? 'business' : 'business_center', web: companyGroup ? 'business' : 'business_center' }} size={16} tintColor={palette.primary} /></View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}><Text numberOfLines={1} style={{ color: tokens.foreground, fontSize: 10, fontWeight: '900' }}>{group.name}</Text><Text style={{ color: tokens.textSoft, fontSize: 7, letterSpacing: 0.5 }}>{companyGroup ? 'COMPANY' : 'UNIT USAHA'}</Text></View>
      <View style={{ alignItems: 'flex-end', gap: 3 }}><Text style={{ color: palette.primary, fontSize: 9, fontWeight: '900' }}>{group.total_members} Karyawan</Text><Text style={{ color: tokens.textSoft, fontSize: 7 }}>{group.total_with_access} aktif · {group.total_without_access} perlu akses</Text></View>
    </Pressable>
    {expanded && <View style={{ borderTopColor: tokens.borderSoft, borderTopWidth: 0.5, paddingHorizontal: 8, paddingTop: 2 }}>
      {group.members.length ? group.members.map((member, index) => <TeamAccessMemberRow key={member.manpower_id} member={member} group={group} index={index + 1} onAction={onMemberAction} />)
        : <Text style={{ paddingVertical: 18, color: tokens.textSoft, fontSize: 9, textAlign: 'center' }}>Belum ada karyawan disetujui pada penempatan ini.</Text>}
    </View>}
  </AppCard>;
}
