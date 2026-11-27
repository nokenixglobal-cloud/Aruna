//====================================================================================
//apps\mobile\src\features\setup-awal\company\step4-pricing\components\pricing-bidang-list.tsx
//====================================================================================

import { AppCard } from '@/components/ui/cards/AppCard';
import { Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { formatSetupMoney } from '../../../shared/utils/format-money';
import type { PricingLine } from '../types/pricing.types';

export function PricingBidangList({ rows, period }: { rows: PricingLine[]; period: string }) {
  const { tokens } = useTheme();
  return <AppCard style={{ width: '100%', gap: 10 }}>
    <Text style={{ color: tokens.foreground, fontSize: 13, fontWeight: '800' }}>Biaya bidang usaha</Text>
    <Text style={{ color: tokens.textSoft, fontSize: 10 }}>Tagihan {period === 'yearly' ? 'tahunan' : 'bulanan'} dihitung berdasarkan jumlah unit usaha.</Text>
    {rows.map((row) => <View key={row.id} style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, borderBottomWidth: 0.5, borderBottomColor: tokens.borderSoft, paddingVertical: 8 }}>
      <View style={{ flex: 1, gap: 3 }}><Text style={{ color: tokens.foreground, fontSize: 11, fontWeight: '600' }}>{row.name} × {row.unitCount}</Text><Text style={{ color: tokens.textSoft, fontSize: 9 }}>{formatSetupMoney(row.pricePerUnit)} / unit</Text></View>
      <Text style={{ color: tokens.foreground, fontSize: 11, fontWeight: '700' }}>{formatSetupMoney(row.subtotal)}</Text>
    </View>)}
  </AppCard>;
}


