//=====================================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\components\PaymentMethodOptions.tsx
//=====================================================================================

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import type { PaymentOption } from '../types/payment.types';

export function PaymentMethodOptions({ title, options, selected, onSelect }: { title: string; options: PaymentOption[]; selected: string; onSelect: (value: PaymentOption) => void }) {
  const { palette, tokens } = useTheme();
  return <View style={{ gap: 8 }}>
    <Text style={{ color: tokens.foreground, fontSize: 13, fontWeight: '800' }}>{title}</Text>
    {options.map((option) => <Pressable key={option.id} accessibilityRole="button" accessibilityState={{ selected: selected === option.type }} onPress={() => onSelect(option)} style={[styles.row, { borderColor: selected === option.type ? palette.primary : tokens.borderSoft, backgroundColor: selected === option.type ? tokens.primarySoft : tokens.card }]}>
      <View style={[styles.radio, { borderColor: selected === option.type ? palette.primary : tokens.border }]}>{selected === option.type && <View style={[styles.dot, { backgroundColor: palette.primary }]} />}</View>
      <View style={{ flex: 1, gap: 2 }}><Text style={{ color: tokens.foreground, fontSize: 12, fontWeight: '700' }}>{option.name}</Text><Text style={{ color: tokens.textSoft, fontSize: 10, lineHeight: 15 }}>{option.description || (option.type === 'QRIS' ? 'Bayar melalui aplikasi yang mendukung QRIS' : 'Transfer melalui virtual account')}</Text></View>
    </Pressable>)}
  </View>;
}

export function PaymentAccountOptions({ accounts, selected, onSelect }: { accounts: PaymentOption[]; selected: string; onSelect: (accountId: string) => void }) {
  const { palette, tokens } = useTheme();
  return <View style={{ gap: 8 }}>
    <Text style={{ color: tokens.foreground, fontSize: 13, fontWeight: '800' }}>Pilih bank tujuan</Text>
    {accounts.map((account) => {
      const code = account.accountCode || account.account_code || '';
      const active = selected === account.id;
      return <Pressable key={account.id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onSelect(account.id)} style={[styles.row, { borderColor: active ? palette.primary : tokens.borderSoft, backgroundColor: active ? tokens.primarySoft : tokens.card }]}>
        <View style={[styles.radio, { borderColor: active ? palette.primary : tokens.border }]}>{active && <View style={[styles.dot, { backgroundColor: palette.primary }]} />}</View>
        <View style={{ flex: 1, gap: 2 }}><Text style={{ color: tokens.foreground, fontSize: 12, fontWeight: '700' }}>{account.bankName || account.bank_name || account.name}</Text><Text style={{ color: tokens.textSoft, fontSize: 10 }}>{[account.accountHolderName || account.account_holder_name, code].filter(Boolean).join(' · ')}</Text></View>
      </Pressable>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  row: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 12, padding: 10 },
  radio: { width: 16, height: 16, borderWidth: 1.5, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});

