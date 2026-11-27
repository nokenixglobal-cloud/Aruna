//===========================================================================================
//apps\mobile\src\features\setup-awal\company\step2-bidang-usaha\components\BusinessFieldSelector.tsx
//===========================================================================================

import { Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SetupChoiceRow } from '../../../shared/components/SetupChoiceRow';
import { useTheme } from '@/theme';
import type { BusinessFieldOption } from '../types/business-field.types';

export function BusinessFieldSelector({ fields, selected, onToggle }: { fields: BusinessFieldOption[]; selected: string[]; onToggle: (id: string | number) => void }) {
  const { tokens } = useTheme();
  return <AppCard style={{ width: '100%', gap: 10 }}>
    <Text style={{ color: tokens.textSoft, fontSize: 11, lineHeight: 17 }}>Pilih bidang usaha yang ingin dikelola perusahaan. Periode tagihan dipilih pada ringkasan biaya.</Text>
    <View style={{ gap: 8 }}>{fields.map((field) => <SetupChoiceRow key={String(field.id)} title={field.nama || field.name || 'Bidang usaha'} selected={selected.includes(String(field.id))} onPress={() => onToggle(field.id)} />)}</View>
  </AppCard>;
}


