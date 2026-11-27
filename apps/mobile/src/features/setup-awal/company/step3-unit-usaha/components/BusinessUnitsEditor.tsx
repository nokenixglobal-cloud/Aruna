//=======================================================================================
//apps\mobile\src\features\setup-awal\company\step3-unit-usaha\components\BusinessUnitsEditor.tsx
//=======================================================================================

import { Pressable, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import type { BusinessUnitDraft } from '../types/business-unit.types';
import { getDuplicateUnitNameIndexes } from '../services/business-unit.service';

type Section = { id: string; name: string; units: BusinessUnitDraft[] };
export function BusinessUnitsEditor({ sections, onChange, onAdd }: { sections: Section[]; onChange: (businessId: string, index: number, key: 'nama_unit' | 'alamat_unit', value: string) => void; onAdd: (businessId: string) => void }) {
  const { palette, tokens } = useTheme();
  return <View style={{ gap: 12 }}>{sections.map((section) => <AppCard key={section.id} style={{ width: '100%', gap: 12 }}>
    <Text style={{ color: tokens.foreground, fontSize: 13, fontWeight: '800' }}>{section.name}</Text>
    {section.units.map((unit, index) => {
      const duplicateName = getDuplicateUnitNameIndexes(section.units).has(index);
      return <View key={`${section.id}-${index}`} style={{ gap: 10, paddingTop: index ? 8 : 0 }}>
      <AppTextInput label={`Nama unit ${index + 1}`} required value={unit.nama_unit} onChangeText={(text) => onChange(section.id, index, 'nama_unit', text)} placeholder="Contoh: Kantor pusat" density="compact" error={duplicateName ? 'Nama unit tidak boleh sama dalam bidang usaha ini.' : undefined} />
      <AppTextInput label="Alamat unit" required value={unit.alamat_unit} onChangeText={(text) => onChange(section.id, index, 'alamat_unit', text)} placeholder="Alamat lengkap" density="compact" multiline />
    </View>;
    })}
    <Pressable accessibilityRole="button" onPress={() => onAdd(section.id)}><Text style={{ color: palette.primary, fontSize: 11, fontWeight: '700' }}>＋ Tambah unit</Text></Pressable>
  </AppCard>)}</View>;
}

