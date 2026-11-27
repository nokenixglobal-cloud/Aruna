//=======================================
//apps\mobile\src\app\dashboard\index.tsx
//=======================================

import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { BusinessDashboardScreen } from '@/components/dashboard/BusinessDashboardScreen';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export default function CompanyDashboardRoute() {
  const { token, user, loading } = useAuth();
  const { tokens } = useTheme();
  const backgroundColor = tokens.background;
  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor }}><ActivityIndicator /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  const companyContextUuid = user.company_uuid || user.company_id;
  if (!companyContextUuid) return <Redirect href="/products" />;
  return <BusinessDashboardScreen kind="company" contextUuid={String(companyContextUuid)} />;
}
