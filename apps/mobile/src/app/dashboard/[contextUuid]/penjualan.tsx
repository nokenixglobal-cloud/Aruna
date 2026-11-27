//=========================================================
//apps\mobile\src\app\dashboard\[contextUuid]\penjualan.tsx
//=========================================================
import { Redirect, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { PenjualanScreen } from '@/features/tenant-unit/penjualan';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export default function PenjualanRoute() {
  const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>();
  const { token, user, loading } = useAuth();
  const { tokens } = useTheme();
  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (!contextUuid || (!hasUserScope(user, 'tenant') && !hasUserScope(user, 'company'))) return <Redirect href="/products" />;
  return <PenjualanScreen contextUuid={contextUuid} />;
}
