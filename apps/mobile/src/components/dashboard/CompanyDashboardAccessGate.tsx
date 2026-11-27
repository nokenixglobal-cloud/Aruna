import { Redirect, usePathname } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuth } from '@/contexts/auth-context';
import { useCompanyWorkspaceAccess } from '@/features/dashboard/hooks/useCompanyWorkspaceAccess';
import { useTheme } from '@/theme';

export function CompanyDashboardAccessGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isCompanyDashboard = pathname === '/dashboard'
    || (pathname.startsWith('/dashboard/') && !pathname.startsWith('/dashboard/employee'));
  const { token, user, loading: authLoading } = useAuth();
  const { isRestrictedStaff, hasAccess, loading: accessLoading } = useCompanyWorkspaceAccess(isCompanyDashboard);
  const { palette, tokens } = useTheme();

  if (!isCompanyDashboard) return children;
  if (authLoading || (token && user && isRestrictedStaff && accessLoading)) {
    return <View style={[styles.loading, { backgroundColor: tokens.background }]}><ActivityIndicator color={palette.primary} /></View>;
  }
  if (isRestrictedStaff && !hasAccess) return <Redirect href="/dashboard/employee" />;
  return children;
}

const styles = StyleSheet.create({
  loading: { flex: 1, minHeight: '100%', alignItems: 'center', justifyContent: 'center' },
});
