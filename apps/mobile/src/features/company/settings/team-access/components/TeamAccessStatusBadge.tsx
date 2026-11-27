//==========================================================================================
//apps\mobile\src\features\company\settings\team-access\components\TeamAccessStatusBadge.tsx
//==========================================================================================
import { Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { getAccessLabel } from '../utils/team-access.utils';
import type { TeamAccessMember } from '../types/team-access.types';

export function TeamAccessStatusBadge({ member }: { member: TeamAccessMember }) {
  const { palette } = useTheme();
  const label = getAccessLabel(member);
  const color = label === 'Aktif' ? palette.success : label === 'Nonaktif' ? palette.danger : palette.warning;
  return <View style={{ borderRadius: 99, backgroundColor: `${color}16`, paddingHorizontal: 7, paddingVertical: 4 }}><Text style={{ color, fontSize: 8, fontWeight: '900' }}>{label}</Text></View>;
}
