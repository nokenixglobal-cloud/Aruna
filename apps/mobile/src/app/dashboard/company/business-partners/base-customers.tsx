//==========================================================================
//apps\mobile\src\app\dashboard\company\business-partners\base-customers.tsx
//==========================================================================
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { CustomerManagementScreen } from '@/features/tenant-unit/customers';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export default function CompanyCustomersRoute() {
  const { token, user, loading } = useAuth();
  const { tokens } = useTheme();
  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  const companyId = String(user.company_id ?? user.company_uuid ?? (user.company as any)?.id ?? '');
  if (!companyId) return <Redirect href="/products" />;
  return <CustomerManagementScreen mode="COMPANY" companyId={companyId} contextName={String(user.company_name ?? user.companyName ?? '')} />;
}
