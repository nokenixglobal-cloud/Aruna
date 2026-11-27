import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import type { AppActionMenuItem } from '@/components/ui/buttons/AppActionMenuButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { AccountingPeriod } from '../types/accounting-period.types';
import { accountingPeriodLabel, accountingPeriodUiStatus } from '../utils/accounting-period.utils';

export function AccountingPeriodRow({ period, activePeriod, busy, onClose }: { period: AccountingPeriod; activePeriod: AccountingPeriod | null; busy: boolean; onClose: () => void }) {
  const { palette, tokens } = useTheme();
  const status = accountingPeriodUiStatus(period, activePeriod);
  const color = status.tone === 'active' ? palette.success : status.tone === 'closed' ? tokens.textSoft : palette.warning;
  const icon: SymbolViewProps['name'] = status.tone === 'active'
    ? { ios: 'clock', android: 'schedule', web: 'schedule' }
    : status.tone === 'closed'
      ? { ios: 'lock.fill', android: 'lock', web: 'lock' }
      : { ios: 'lock.open', android: 'lock_open', web: 'lock_open' };
  const actions: AppActionMenuItem[] = [{
    key: 'close-period',
    label: 'Tutup Buku',
    description: 'Kunci transaksi dan anggaran pada periode ini.',
    icon: { ios: 'lock.fill', android: 'lock', web: 'lock' },
    disabled: busy,
    onPress: onClose,
  }];

  return <AppCard padding={10} radius={10} style={[styles.card, status.tone === 'active' && styles.cardWithAction]}>
    <View style={[styles.iconWell, { backgroundColor: `${color}18` }]}><SymbolView name={icon} size={15} tintColor={color} /></View>
    <View style={styles.copy}>
      <Text numberOfLines={1} style={[styles.period, { color: tokens.foreground }]}>{accountingPeriodLabel(period)}</Text>
      <Text style={[styles.status, { color }]}>{status.label}</Text>
    </View>
    {status.tone === 'active' ? (busy
      ? <ActivityIndicator size="small" color={palette.primary} style={styles.menu} />
      : <View style={styles.menu}><AppActionMenuButton floating title="Aksi periode" subtitle={accountingPeriodLabel(period)} accessibilityLabel={`Aksi periode ${accountingPeriodLabel(period)}`} items={actions} /></View>)
      : <Text style={[styles.history, { color: tokens.textSoft }]}>{status.tone === 'closed' ? 'Histori' : 'Mendatang'}</Text>}
  </AppCard>;
}

const styles = StyleSheet.create({ card: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 9, position: 'relative' }, cardWithAction: { paddingRight: 35 }, iconWell: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, copy: { flex: 1, minWidth: 0, gap: 3 }, period: { fontSize: 10, fontWeight: '800' }, status: { fontSize: 8, fontWeight: '700' }, history: { fontSize: 8, fontWeight: '700' }, menu: { position: 'absolute', top: -1, right: -1 } });
