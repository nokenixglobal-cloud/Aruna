//===================================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\components\PaymentSummaryCard.tsx
//===================================================================================

import { AppCard } from '@/components/ui/cards/AppCard';
import { Text } from 'react-native';
import { useTheme } from '@/theme';
import { formatSetupMoney } from '../../utils/format-money';

export function PaymentSummaryCard({ total, label = 'Total setup awal' }: { total: number; label?: string }) {
  const { palette, tokens } = useTheme();
  return <AppCard style={{ width: '100%', gap: 6 }}><Text style={{ color: tokens.textSoft, fontSize: 11 }}>{label}</Text><Text style={{ color: palette.primary, fontSize: 21, fontWeight: '800' }}>{formatSetupMoney(total)}</Text></AppCard>;
}


