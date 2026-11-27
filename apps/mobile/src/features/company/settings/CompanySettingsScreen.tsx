//===================================================================
//apps\mobile\src\features\company\settings\CompanySettingsScreen.tsx
//===================================================================
import { Redirect } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { CompanySettingsHomeScreen } from './screens/CompanySettingsHomeScreen';
import { AuditLogScreen } from './audit-log';
import { DocumentFormatScreen } from './format-dokumen';
import { SecuritySettingsScreen } from './keamanan';
import { NotificationsSettingsScreen } from './notifikasi';
import { CompanySystemSettingsScreen } from './system';
import { TeamAccessScreen } from './team-access';
import type { CompanySettingsSection } from './types/settings.types';

export type { CompanySettingsSection } from './types/settings.types';

const moduleScreens = {
  'audit-log': AuditLogScreen,
  'format-dokumen': DocumentFormatScreen,
  keamanan: SecuritySettingsScreen,
  notifikasi: NotificationsSettingsScreen,
  system: CompanySystemSettingsScreen,
  'team-access': TeamAccessScreen,
};

export function CompanySettingsScreen({ section }: { section: CompanySettingsSection }) {
  const { token, user } = useAuth();
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  if (section === 'overview') return <CompanySettingsHomeScreen />;
  const Screen = moduleScreens[section];
  return <Screen />;
}
