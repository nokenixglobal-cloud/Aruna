//======================================
//apps\mobile\src\app\(auth)\_layout.tsx
//======================================

import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

export default function AuthLayout() {
  const { tokens } = useTheme();
  return (
    <Stack screenOptions={{
      headerShown: false,
      animation: 'fade',
      contentStyle: { backgroundColor: tokens.background },
    }} />
  );
}
