//==================================================================================
//apps\mobile\src\features\setup-awal\company\step4-pricing\components\addon-module-card.tsx
//==================================================================================

import { AppCard } from '@/components/ui/cards/AppCard';
import { Text, View } from 'react-native';
import { SetupChoiceRow } from '../../../shared/components/SetupChoiceRow';
import { formatSetupMoney } from '../../../shared/utils/format-money';
import { useTheme } from '@/theme';
import type { AddonOption } from '../types/pricing.types';

export function AddonModuleCard({ options, onToggle }: { options: AddonOption[]; onToggle: (id: string) => void }) {
  const { tokens } = useTheme();
  return <AppCard style={{ width: '100%', gap: 10 }}>
    <View style={{ gap: 3 }}><Text style={{ color: tokens.foreground, fontSize: 13, fontWeight: '800' }}>Add-on menu</Text><Text style={{ color: tokens.textSoft, fontSize: 10, lineHeight: 15 }}>Pilih fitur tambahan bila dibutuhkan. Anda dapat melewati pilihan ini.</Text></View>
    {options.length ? options.map((option) => <SetupChoiceRow key={option.id} title={option.name} subtitle={`${option.monthlyPrice > 0 ? `${formatSetupMoney(option.monthlyPrice)} / bulan` : 'Tarif bulanan belum diatur'}  ·  ${option.yearlyPrice > 0 ? `${formatSetupMoney(option.yearlyPrice)} / tahun` : 'Tarif tahunan belum diatur'}`} selected={option.selected} onPress={() => onToggle(option.id)} />) : <Text style={{ color: tokens.textSoft, fontSize: 10 }}>Belum ada add-on yang tersedia. Anda tetap dapat melanjutkan dengan fitur dasar.</Text>}
  </AppCard>;
}


