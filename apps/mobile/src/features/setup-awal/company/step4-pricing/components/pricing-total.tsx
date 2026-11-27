//==============================================================================
//apps\mobile\src\features\setup-awal\company\step4-pricing\components\pricing-total.tsx
//==============================================================================

import { AppCard } from '@/components/ui/cards/AppCard';
import { Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { formatSetupMoney } from '../../../shared/utils/format-money';

export function PricingTotal({ total, period }: { total: number; period: string }) {
  const { palette, tokens } = useTheme();
  return <AppCard style={{ width: '100%', gap: 7 }}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
      <Text style={{ color: tokens.foreground, fontSize: 13, fontWeight: '800' }}>Total setup awal</Text>
      <Text style={{ color: palette.primary, fontSize: 16, fontWeight: '900' }}>{formatSetupMoney(total)}</Text>
    </View>
    <Text style={{ color: tokens.textSoft, fontSize: 10 }}>Periode pembayaran {period === 'yearly' ? 'tahunan' : 'bulanan'}.</Text>
  </AppCard>;
}


