//============================================================================
//apps\mobile\src\features\tenant-unit\products\routes\ProductContextRoute.tsx
//============================================================================
import { ActivityIndicator, View } from 'react-native';
import type { ReactNode } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { useProductContext } from '../hooks/useProductContext';
export function ProductContextRoute({ contextUuid, children }: { contextUuid?: string; children: (context: { mode: 'TENANT' | 'UNIT'; name: string }) => ReactNode }) {
  const { token, user, loading: authLoading } = useAuth(); const { tokens } = useTheme(); const state = useProductContext(token, contextUuid);
  if (authLoading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (state.loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  if (!contextUuid || state.error || !state.context) return <Redirect href="/products" />;
  return <>{children(state.context)}</>;
}
