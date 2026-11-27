//====================================================================================
//apps\mobile\src\features\setup-awal\company\step1-company\components\CompanyIdentityForm.tsx
//====================================================================================

import { Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { SetupChoiceRow } from '../../../shared/components/SetupChoiceRow';
import { useTheme } from '@/theme';
import type { CompanyIdentityDraft, CompanyTypeOption } from '../types/company.types';

export function CompanyIdentityForm({ value, types, onChange }: { value: CompanyIdentityDraft; types: CompanyTypeOption[]; onChange: <K extends keyof CompanyIdentityDraft>(key: K, value: CompanyIdentityDraft[K]) => void }) {
  const { palette, tokens } = useTheme();
  return <AppCard style={{ width: '100%', gap: 12 }}>
    <AppTextInput label="Nama perusahaan" required value={value.companyName} onChangeText={(text) => onChange('companyName', text)} placeholder="Nama sesuai dokumen legal" density="compact" />
    <View style={{ gap: 8 }}>
      <Text style={{ color: tokens.textSoft, fontSize: 11, fontWeight: '700' }}>Bentuk usaha <Text style={{ color: palette.danger }}>*</Text></Text>
      {types.map((item) => <SetupChoiceRow key={String(item.id)} title={item.nama || item.name || 'Bentuk usaha'} selected={value.companyType === String(item.id)} onPress={() => onChange('companyType', String(item.id))} />)}
    </View>
    <AppTextInput label="Alamat perusahaan" required value={value.address} onChangeText={(text) => onChange('address', text)} placeholder="Alamat terdaftar" density="compact" multiline />
    <AppTextInput label="NPWP" required value={value.npwp} onChangeText={(text) => onChange('npwp', text.replace(/\D/g, '').slice(0, 15))} placeholder="15 digit" keyboardType="number-pad" density="compact" />
    <AppTextInput label="NIB" required value={value.nib} onChangeText={(text) => onChange('nib', text.replace(/\D/g, '').slice(0, 13))} placeholder="13 digit" keyboardType="number-pad" density="compact" />
  </AppCard>;
}


