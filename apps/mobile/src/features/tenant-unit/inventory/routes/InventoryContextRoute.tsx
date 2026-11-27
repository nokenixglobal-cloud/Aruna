//===============================================================================
//apps\mobile\src\features\tenant-unit\inventory\routes\InventoryContextRoute.tsx
//===============================================================================
import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { useInventoryContext } from '../hooks/useInventoryContext';
import type { InventoryMode } from '../types/inventory.types';

export function InventoryContextRoute({ contextUuid, children }: { contextUuid?: string; children: (context: { mode: InventoryMode; name: string }) => ReactNode }) {
  const { token, user, loading: authLoading } = useAuth();
  const { tokens } = useTheme();
  const state = useInventoryContext(token, contextUuid);
  if (authLoading || state.loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator color={tokens.foreground} /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (!contextUuid || state.error || !state.context) return <Redirect href="/products" />;
  return <>{children(state.context)}</>;
}
