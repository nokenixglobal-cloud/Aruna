//=====================================================================================================
//apps\mobile\src\features\tenant-unit\configuration\cash-accounts\components\CashAccountRecordCard.tsx
//=====================================================================================================
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { CashAccountRecord, CashAccountType } from '../types/cash-account.types';
import { accountTypeLabel } from '../utils/cash-account.utils';
import { resolveCashAccountLogo } from '../services/cash-account.service';

export function CashAccountRecordCard({ record, busy, onEdit, onToggle, onDelete }: { record: CashAccountRecord; busy?: boolean; onEdit: () => void; onToggle: () => void; onDelete: () => void }) {
  const { palette, tokens } = useTheme();
  const accountIcons: Record<CashAccountType, SymbolViewProps['name']> = {
    KAS: { ios: 'banknote', android: 'payments', web: 'payments' },
    BANK: { ios: 'building.columns', android: 'account_balance', web: 'account_balance' },
    'E-WALLET': { ios: 'wallet.pass', android: 'wallet', web: 'wallet' },
  };
  const detail = record.accountType === 'BANK'
    ? [record.bankName, record.accountNumber].filter(Boolean).join(' · ')
    : record.accountType === 'E-WALLET'
      ? [record.provider, record.accountNumber].filter(Boolean).join(' · ')
      : 'Saldo kas internal';
  const channels = record.paymentChannels.length ? record.paymentChannels.join(' · ') : '';
  const logo = resolveCashAccountLogo(record.bankLogo);
  const actions = [
    { key: 'edit', label: 'Ubah akun', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, onPress: onEdit },
    { key: 'toggle', label: record.isActive ? 'Nonaktifkan' : 'Aktifkan', icon: { ios: 'power', android: 'power_settings_new', web: 'power_settings_new' }, onPress: onToggle },
    { key: 'delete', label: 'Hapus akun', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, onPress: onDelete, danger: true },
  ] as const;

  return <AppCard padding={10} radius={8} style={[styles.card, { opacity: busy ? 0.55 : 1 }]}>
    <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}>
      {logo ? <Image source={{ uri: logo }} resizeMode="contain" style={styles.logo} /> : <SymbolView name={accountIcons[record.accountType]} size={16} tintColor={palette.primary} />}
    </View>
    <View style={styles.copy}>
      <Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{record.accountName || 'Tanpa nama'}</Text>
      <View style={styles.metaRow}>
        <Text style={[styles.type, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>{accountTypeLabel(record.accountType)}</Text>
        {!!record.accountCode && <Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{record.accountCode}</Text>}
      </View>
      {!!detail && <Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{detail}</Text>}
      {!!record.accountHolderName && <Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>a.n. {record.accountHolderName}</Text>}
      {!!channels && <Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{channels}</Text>}
      {!!record.description && <Text numberOfLines={2} style={[styles.meta, { color: tokens.textMuted }]}>{record.description}</Text>}
    </View>
    <Text style={[styles.status, { color: record.isActive ? palette.success : palette.warning }]}>{record.isActive ? 'Aktif' : 'Nonaktif'}</Text>
    <AppActionMenuButton title="Aksi akun kas" subtitle={record.accountName} items={actions as any} />
  </AppCard>;
}

const styles = StyleSheet.create({ card: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 8 }, icon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 8 }, logo: { width: 27, height: 27 }, copy: { flex: 1, minWidth: 0, gap: 3 }, name: { fontSize: 11, fontWeight: '800' }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 }, type: { overflow: 'hidden', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2, fontSize: 7, fontWeight: '800' }, meta: { fontSize: 8, lineHeight: 11 }, status: { fontSize: 8, fontWeight: '800' } });
