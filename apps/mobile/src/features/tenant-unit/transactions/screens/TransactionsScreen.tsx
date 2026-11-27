//================================================================================
//apps\mobile\src\features\tenant-unit\transactions\screens\TransactionsScreen.tsx
//================================================================================
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { PAYMENT_METHODS, TRANSACTION_STATUSES } from '../constants/transaction-options';
import { useTransactionDetail, useTransactions } from '../hooks/useTransactions';
import type { Transaction, TransactionPaymentMethod, TransactionStatus, TransactionsMode } from '../types/transaction.types';
import { TransactionRecordCard } from '../components/TransactionRecordCard';
import { TransactionDetailSheet } from '../components/TransactionDetailSheet';
import { formatRupiah, transactionRemaining } from '../utils/transaction.utils';

type ViewFilter = 'all' | 'paid' | 'remaining';

export function TransactionsScreen({ contextUuid, mode, contextName = '' }: { contextUuid: string; mode: TransactionsMode; contextName?: string }) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useTransactions(token, contextUuid, mode);
  const [view, setView] = useState<ViewFilter>('all');
  const [selected, setSelected] = useState<Transaction | null>(null);
  const detail = useTransactionDetail(token, contextUuid, mode, selected?.id);
  const visible = useMemo(() => data.transactions.filter((transaction) => view === 'paid' ? transactionRemaining(transaction) <= 0 : view === 'remaining' ? transactionRemaining(transaction) > 0 : true), [data.transactions, view]);
  const patchFilter = (patch: Partial<typeof data.filter>) => data.setFilter((current) => ({ ...current, ...patch }));
  const reset = () => { data.setFilter({ search: '', status: 'all', paymentMethod: 'all' }); setView('all'); };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Transaksi" subtitle={mode === 'TENANT' ? `${contextName || 'Tenant'} · Semua transaksi` : `${contextName || 'Unit usaha'} · Transaksi unit`} onBack={() => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any)} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang transaksi" onPress={() => void data.reload()} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload()} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={styles.sectionHeading}><View><Text style={[styles.eyebrow, { color: palette.primary }]}>RINGKASAN TRANSAKSI</Text><Text style={[styles.heading, { color: tokens.foreground }]}>Performa pembayaran</Text></View><Text style={[styles.count, { color: tokens.textSoft }]}>{data.transactions.length} transaksi</Text></View>
      <View style={styles.metrics}>
        <SummaryMetricCard label="Total transaksi" value={data.loading ? '—' : data.summary.totalTransactions} icon="doc.text" accentColor={palette.primary} hint="Sesuai filter" />
        <SummaryMetricCard label="Total nilai" value={data.loading ? '—' : data.summary.totalAmount} icon="wallet" accentColor={palette.primary} currency={!data.loading} compactCurrency hint="Nilai transaksi" />
        <SummaryMetricCard label="Sudah dibayar" value={data.loading ? '—' : data.summary.totalPaid} icon="creditcard" accentColor={palette.success} currency={!data.loading} compactCurrency hint="Pembayaran masuk" />
        <SummaryMetricCard label="Sisa pembayaran" value={data.loading ? '—' : data.summary.totalRemaining} icon="wallet" accentColor={data.summary.totalRemaining > 0 ? palette.warning : palette.success} currency={!data.loading} compactCurrency hint="Belum lunas" />
      </View>

      <AppCard padding={10} radius={7} style={styles.filtersCard}>
        <View style={styles.filterHeading}><View><Text style={[styles.filterTitle, { color: tokens.foreground }]}>Cari dan filter</Text><Text style={[styles.filterCaption, { color: tokens.textSoft }]}>Ringkasan dan daftar mengikuti filter.</Text></View><Pressable accessibilityRole="button" onPress={reset} style={styles.reset}><SymbolView name={{ ios: 'arrow.counterclockwise', android: 'restart_alt', web: 'restart_alt' }} size={13} tintColor={tokens.textSoft} /><Text style={[styles.resetText, { color: tokens.textSoft }]}>Atur ulang</Text></Pressable></View>
        <AppTextInput value={data.filter.search} onChangeText={(search) => patchFilter({ search })} placeholder="Nomor transaksi, invoice, customer..." returnKeyType="search" density="compact" leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textSoft} />} trailing={data.filter.search ? <Pressable accessibilityLabel="Hapus pencarian" onPress={() => patchFilter({ search: '' })}><Text style={[styles.clear, { color: tokens.textSoft }]}>×</Text></Pressable> : undefined} />
        <View style={styles.selectRow}><View style={styles.select}><AppSearchableSelect label="Status" labelStyle={styles.filterFieldLabel} placeholder="Semua status" searchPlaceholder="Cari status..." options={TRANSACTION_STATUSES} value={data.filter.status} onValueChange={(status) => patchFilter({ status: status as TransactionStatus | 'all' })} /></View><View style={styles.select}><AppSearchableSelect label="Metode pembayaran" labelStyle={styles.filterFieldLabel} placeholder="Semua metode" searchPlaceholder="Cari metode..." options={PAYMENT_METHODS} value={data.filter.paymentMethod} onValueChange={(paymentMethod) => patchFilter({ paymentMethod: paymentMethod as TransactionPaymentMethod | 'all' })} /></View></View>
        <View style={styles.dateRow}><View style={styles.dateField}><AppDatePicker label="Tanggal mulai" labelStyle={styles.filterFieldLabel} value={data.filter.startDate} maxDate={data.filter.endDate} onChange={(startDate) => patchFilter({ startDate })} placeholder="Pilih tanggal" /></View><View style={styles.dateField}><AppDatePicker label="Tanggal akhir" labelStyle={styles.filterFieldLabel} value={data.filter.endDate} minDate={data.filter.startDate} onChange={(endDate) => patchFilter({ endDate })} placeholder="Pilih tanggal" /></View></View>
      </AppCard>

      <AppFilterTabs accessibilityLabel="Filter pembayaran transaksi" options={[{ value: 'all', label: 'Semua' }, { value: 'paid', label: 'Sudah dibayar' }, { value: 'remaining', label: 'Belum lunas' }]} value={view} onValueChange={setView} />

      <View style={styles.listHeading}><View style={styles.listIcon}><SymbolView name={{ ios: 'receipt', android: 'receipt_long', web: 'receipt_long' }} size={16} tintColor={palette.primary} /></View><View style={styles.listCopy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>Daftar Transaksi</Text><Text numberOfLines={1} style={[styles.listSubtitle, { color: tokens.textSoft }]}>{contextName || (mode === 'TENANT' ? 'Tenant' : 'Unit usaha')}</Text></View><Text style={[styles.listCount, { color: tokens.textSoft }]}>{data.loading ? '…' : `${visible.length} item`}</Text></View>

      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.emptyText, { color: tokens.textSoft }]}>Memuat transaksi…</Text></View>
        : data.error ? <AppCard padding={16} radius={8} style={styles.empty}><Text style={[styles.emptyTitle, { color: palette.danger }]}>Transaksi gagal dimuat</Text><Text style={[styles.emptyText, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>
          : visible.length ? <View style={styles.records}>{visible.map((transaction) => <TransactionRecordCard key={transaction.id} transaction={transaction} onPress={() => setSelected(transaction)} />)}</View>
            : <AppEmptyState icon={{ ios: 'tray', android: 'inbox', web: 'inbox' }} title={data.transactions.length ? 'Transaksi tidak ditemukan' : 'Belum ada transaksi'} description={data.transactions.length ? 'Ubah filter atau rentang tanggal untuk melihat transaksi lainnya.' : 'Transaksi yang tercatat akan muncul di sini.'} />}
    </ScrollView>
    <TransactionDetailSheet transaction={detail.transaction} fallback={selected} mode={mode} loading={detail.loading} error={detail.error} onClose={() => setSelected(null)} />
    <MarketplaceFooter area="dashboard" isLoggedIn user={user} onRefreshUser={() => { void refreshUser(); }} onHomePress={() => router.replace('/products')} onLoginPress={() => router.replace('/login')} onDashboardPress={() => router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any)} onSystemDashboardPress={() => undefined} onChatPress={() => router.push('/(buyer)/chat' as any)} onOpenStore={() => router.push('/tenant/open' as any)} onSignOut={() => void signOut()} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 18, gap: 10 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, sectionHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }, eyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 1.1 }, heading: { marginTop: 2, fontSize: 14, fontWeight: '900' }, count: { fontSize: 8, paddingBottom: 2 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, filtersCard: { gap: 8 }, filterHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5 }, filterTitle: { fontSize: 10, fontWeight: '800' }, filterCaption: { marginTop: 2, fontSize: 8 }, reset: { flexDirection: 'row', alignItems: 'center', gap: 3, padding: 5 }, resetText: { fontSize: 8, fontWeight: '700' }, clear: { fontSize: 19, lineHeight: 20 }, selectRow: { flexDirection: 'column', gap: 8 }, select: { width: '100%' }, filterFieldLabel: { fontSize: 10, lineHeight: 13 }, dateRow: { flexDirection: 'row', gap: 6 }, dateField: { flex: 1, minWidth: 0 }, listHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 1 }, listIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: 'rgba(20,120,170,0.10)' }, listCopy: { flex: 1, minWidth: 0, gap: 2 }, listTitle: { fontSize: 10, fontWeight: '800' }, listSubtitle: { fontSize: 8 }, listCount: { fontSize: 8, fontWeight: '700' }, loading: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 8 }, records: { gap: 7 }, empty: { minHeight: 160, alignItems: 'center', justifyContent: 'center', gap: 7 }, emptyIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, emptyTitle: { fontSize: 11, fontWeight: '800' }, emptyText: { fontSize: 9, lineHeight: 14, textAlign: 'center' } });
