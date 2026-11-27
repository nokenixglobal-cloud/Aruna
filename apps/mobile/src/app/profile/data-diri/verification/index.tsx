import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, SafeAreaView } from 'react-native';
import { useTheme } from '@/theme';

/** Compatibility redirect for links saved before Step 4 was renamed. */
export default function LegacyVerificationRoute() {
  const params = useLocalSearchParams<{ next?: string | string[] }>();
  const { tokens } = useTheme();
  const next = Array.isArray(params.next) ? params.next[0] : params.next;

  useEffect(() => {
    router.replace({ pathname: '/profile/data-diri/selesai', params: next ? { next } : {} } as any);
  }, [next]);

  return <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></SafeAreaView>;
}
