//======================================================================================
//apps\mobile\src\features\tenant-unit\customers\components\CustomerManagementScreen.tsx
//======================================================================================
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useAuth } from '@/contexts/auth-context';
import { fetchCompanyDashboardProfile, type CompanyUnit } from '@/lib/api';
import { useTheme } from '@/theme';
import { useCustomers } from '../hooks/useCustomers';
import { CustomerDetailSheet } from './CustomerDetailSheet';
import { CustomerFormSheet } from './CustomerFormSheet';
import { CustomerRecordCard } from './CustomerRecordCard';
import type { Customer, CustomerFormValues, CustomerMode, CustomerUnit } from '../types/customer.types';

type Props = { mode: CustomerMode; tenantId?: string | null; companyId?: string | null; unitUuid?: string | null; contextName?: string };
type StatusFilter = 'all' | 'active' | 'inactive';

export function CustomerManagementScreen({ mode, tenantId: tenantIdProp, companyId: companyIdProp, unitUuid = null, contextName = '' }: Props) {
  const { token, user } = useAuth();
  const { palette, tokens } = useTheme();
  const tenantId = tenantIdProp ?? (mode === 'TENANT' ? String(user?.tenant_id ?? user?.tenantId ?? '') : null);
  const companyId = companyIdProp ?? (mode !== 'TENANT' ? String(user?.company_id ?? user?.company_uuid ?? '') : null);
  const [units, setUnits] = useState<CustomerUnit[]>([]);
  const [companyName, setCompanyName] = useState('');
  const [companyLoading, setCompanyLoading] = useState(mode === 'COMPANY');
  const [unitFilter, setUnitFilter] = useState<string | null>(unitUuid);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [formVisible, setFormVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [detailCustomer, setDetailCustomer] = useState<Customer | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const data = useCustomers({
    token,
    mode,
    tenantId,
    companyId,
    unitUuid: mode === 'UNIT' ? unitUuid : null,
    search: search.trim() || undefined,
    enabled: Boolean(token) && (mode === 'TENANT' ? Boolean(tenantId) : Boolean(companyId)),
  });

  useEffect(() => {
    if (!token || mode === 'TENANT') { setUnits([]); setCompanyName(''); setCompanyLoading(false); return; }
    let current = true;
    setCompanyLoading(true);
    void fetchCompanyDashboardProfile(token).then((profile) => {
      if (!current) return;
      setCompanyName(String(profile?.company_name ?? profile?.name ?? '').trim());
      const nextUnits: CustomerUnit[] = (profile?.units ?? []).map((unit: CompanyUnit) => ({ id: String(unit.unit_uuid), nama_unit: unit.nama_unit ?? unit.unit_name ?? unit.name ?? 'Unit usaha', kode_unit: typeof unit.kode_unit === 'string' ? unit.kode_unit : null })).filter((unit) => unit.id);
      setUnits(nextUnits);
    }).catch(() => { if (current) setUnits([]); }).finally(() => { if (current) setCompanyLoading(false); });
    return () => { current = false; };
  }, [mode, token]);

  useEffect(() => { setUnitFilter(unitUuid); }, [unitUuid]);

  const scopedCustomers = useMemo(() => mode === 'COMPANY' && unitFilter ? data.customers.filter((customer) => customer.unit_uuid === unitFilter) : data.customers, [data.customers, mode, unitFilter]);
  const visibleCustomers = useMemo(() => scopedCustomers.filter((customer) => filter === 'all' || (filter === 'active' ? customer.is_active !== false : customer.is_active === false)), [filter, scopedCustomers]);
  const unitNames = useMemo(() => new Map(units.map((unit) => [unit.id, unit.nama_unit || 'Unit usaha'])), [units]);
  const activeCount = scopedCustomers.filter((customer) => customer.is_active !== false).length;
  const inactiveCount = scopedCustomers.length - activeCount;
  const emailCount = scopedCustomers.filter((customer) => Boolean(customer.email?.trim())).length;
  const companyOptions = useMemo(() => [{ value: '', label: 'Semua unit usaha', description: 'Tampilkan data customer lintas unit.' }, ...units.map((unit) => ({ value: unit.id, label: unit.nama_unit || 'Unit usaha', description: unit.kode_unit || 'Unit perusahaan' }))], [units]);

  if (!token || !user) return <Redirect href="/login" />;
  if (mode === 'TENANT' && !tenantId) return <Redirect href="/products" />;
  if (mode !== 'TENANT' && !companyId) return <Redirect href="/products" />;

  const refresh = async () => {
    setRefreshing(true);
    try { await data.reload(); } finally { setRefreshing(false); }
  };
  const openCreate = () => {
    if (mode === 'COMPANY' && units.length === 0 && !companyLoading) {
      Alert.alert('Unit usaha belum tersedia', 'Tambahkan unit usaha terlebih dahulu sebelum membuat customer company.');
      return;
    }
    setEditingCustomer(null);
    setFormVisible(true);
  };
  const closeForm = () => { if (!data.saving) { setFormVisible(false); setEditingCustomer(null); } };
  const saveCustomer = async (values: CustomerFormValues, selectedUnitUuid: string | null) => {
    if (!token) return;
    if (editingCustomer) await data.update(editingCustomer.id, values, selectedUnitUuid);
    else await data.create(values, selectedUnitUuid);
    setFormVisible(false);
    setEditingCustomer(null);
  };
  const editCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormVisible(true);
  };
  const removeCustomer = (customer: Customer) => Alert.alert('Hapus customer?', `${customer.name} akan dihapus dari daftar customer.`, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: () => { void data.remove(customer.id, customer.unit_uuid ?? unitUuid).then(() => setDetailCustomer(null)).catch((cause) => Alert.alert('Tidak dapat menghapus customer', cause instanceof Error ? cause.message : 'Silakan coba lagi.')); } },
  ]);
  const toggleCustomer = async (customer: Customer) => {
    try { await data.setActive(customer, customer.is_active === false); }
    catch (cause) { Alert.alert('Status customer gagal diperbarui', cause instanceof Error ? cause.message : 'Silakan coba lagi.'); }
  };
  const goBack = () => {
    if (mode === 'COMPANY') { router.replace('/dashboard/company/business-partners' as any); return; }
    if (router.canGoBack()) router.back();
    else router.replace(`/dashboard/${encodeURIComponent(unitUuid || tenantId || '')}` as any);
  };
  const subtitle = contextName.trim() || (mode === 'COMPANY'
    ? companyName || String(user?.company_name ?? user?.companyName ?? user?.nama_perusahaan ?? (user?.company as any)?.company_name ?? 'Company')
    : mode === 'UNIT'
      ? unitNames.get(unitUuid ?? '') || String(user?.unit_name ?? user?.nama_unit ?? 'Unit usaha')
      : String(user?.tenant_name ?? user?.tenantName ?? (user?.tenant as any)?.tenant_name ?? (user?.tenant as any)?.name ?? 'Tenant'));

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Customer" subtitle={subtitle} onBack={goBack} backAccessibilityLabel="Kembali ke Business Partners" trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang customer" onPress={() => void refresh()} style={styles.refreshButton}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={styles.summarySection}>
        <View style={styles.sectionIntro}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Ringkasan pelanggan</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Pantau status dan kelengkapan kontak customer.</Text></View>
        <View style={styles.metrics}>
          <SummaryMetricCard label="Total customer" hint="Semua terdaftar" value={scopedCustomers.length} icon="users" accentColor={palette.primary} />
          <SummaryMetricCard label="Aktif" hint="Siap bertransaksi" value={activeCount} icon="checkmark.circle" accentColor={palette.success} />
          <SummaryMetricCard label="Nonaktif" hint="Tidak aktif saat ini" value={inactiveCount} icon="xmark.circle" accentColor={palette.warning} />
          <SummaryMetricCard label="Memiliki email" hint="Kontak email tersedia" value={emailCount} icon="doc.text" accentColor={palette.info} />
        </View>
      </View>

      {mode === 'COMPANY' && <AppSearchableSelect label="Unit usaha" placeholder={companyLoading ? 'Memuat unit…' : 'Semua unit usaha'} searchPlaceholder="Cari unit…" options={companyOptions} value={unitFilter ?? ''} disabled={companyLoading} onValueChange={(value) => setUnitFilter(value || null)} />}

      <View style={styles.searchSection}>
        <View style={styles.sectionIntro}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Cari customer</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Temukan lewat nama, kode, email, atau nomor HP.</Text></View>
        <AppTextInput value={search} onChangeText={setSearch} placeholder="Cari nama, kode, email, HP…" returnKeyType="search" variant="soft" leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textSoft} />} trailing={!!search ? <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => setSearch('')} hitSlop={8}><Text style={[styles.clearSearch, { color: tokens.textSoft }]}>×</Text></Pressable> : undefined} />
      </View>

      <View style={[styles.filters, { backgroundColor: tokens.surfaceSoft }]}>{(['all', 'active', 'inactive'] as const).map((item) => {
        const selected = filter === item;
        return <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setFilter(item)} style={[styles.filterButton, selected && { backgroundColor: tokens.card, borderColor: tokens.borderSoft }]}><Text style={[styles.filterText, { color: selected ? palette.primary : tokens.textSoft }]}>{item === 'all' ? 'Semua' : item === 'active' ? 'Aktif' : 'Nonaktif'}</Text></Pressable>;
      })}</View>

      {!!data.error && <AppCard padding={11} radius={7} tone="soft"><Text style={[styles.errorTitle, { color: palette.danger }]}>Data customer gagal dimuat</Text><Text style={[styles.message, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" style={styles.retry} onPress={() => void data.reload()} /></AppCard>}

      {data.loading || companyLoading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.message, { color: tokens.textSoft }]}>Memuat data customer…</Text></View> : data.error ? null : visibleCustomers.length > 0 ? <View style={styles.records}>{visibleCustomers.map((customer) => <CustomerRecordCard key={customer.id} customer={customer} unitName={mode === 'COMPANY' ? unitNames.get(customer.unit_uuid ?? '') : undefined} onOpen={() => setDetailCustomer(customer)} onEdit={() => editCustomer(customer)} onToggle={() => void toggleCustomer(customer)} onDelete={() => removeCustomer(customer)} />)}</View> : <AppEmptyState icon={{ ios: 'person.2', android: 'groups', web: 'groups' }} title={search ? 'Customer tidak ditemukan' : 'Belum ada customer'} description={search ? 'Coba kata kunci lain.' : mode === 'COMPANY' ? 'Customer dikelola berdasarkan unit usaha company.' : 'Tambahkan customer untuk mulai mengelola kontak dan transaksi.'} />}
    </ScrollView>

    <AppStickyActionCard style={styles.stickyCard}>
      <View style={styles.stickyPrompt}>
        <View style={[styles.stickyIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'person.badge.plus', android: 'person_add_alt_1', web: 'person_add_alt_1' }} size={16} tintColor={palette.primary} /></View>
        <View style={styles.stickyCopy}><Text numberOfLines={1} style={[styles.stickyTitle, { color: tokens.foreground }]}>Pelanggan baru?</Text><Text numberOfLines={1} style={[styles.stickyCaption, { color: tokens.textSoft }]}>Tambahkan ke daftar customer</Text></View>
      </View>
      <AppButton accessibilityLabel="Tambah customer" size="small" onPress={openCreate} style={styles.stickyButton}><View style={styles.stickyButtonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.stickyButtonText, { color: palette.primaryForeground }]}>Tambah Customer</Text></View></AppButton>
    </AppStickyActionCard>

    <CustomerFormSheet visible={formVisible} onClose={closeForm} onSubmit={saveCustomer} initialCustomer={editingCustomer} mode={mode} ownerName={subtitle} token={token} tenantId={tenantId} companyId={companyId} units={units} defaultUnitUuid={mode === 'UNIT' ? unitUuid : mode === 'COMPANY' ? unitFilter : null} saving={data.saving} />
    <CustomerDetailSheet customer={detailCustomer} onClose={() => setDetailCustomer(null)} onEdit={() => { const target = detailCustomer; setDetailCustomer(null); setTimeout(() => target && editCustomer(target), 260); }} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, refreshButton: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 16, gap: 10 }, summarySection: { gap: 6 }, sectionIntro: { gap: 2 }, sectionTitle: { fontSize: 11, fontWeight: '800' }, sectionCaption: { fontSize: 8, lineHeight: 12 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, searchSection: { gap: 6 }, clearSearch: { fontSize: 20, lineHeight: 22 }, filters: { flexDirection: 'row', alignSelf: 'flex-start', gap: 3, padding: 3, borderRadius: 7 }, filterButton: { minWidth: 68, minHeight: 29, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: 'transparent', borderRadius: 5, paddingHorizontal: 8 }, filterText: { fontSize: 9, fontWeight: '700' }, records: { gap: 7 }, loading: { flex: 1, minHeight: 130, alignItems: 'center', justifyContent: 'center', gap: 8 }, message: { fontSize: 9, lineHeight: 14, textAlign: 'center' }, errorTitle: { fontSize: 11, fontWeight: '800', marginBottom: 3 }, retry: { marginTop: 5 }, stickyCard: { gap: 8 }, stickyPrompt: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8 }, stickyIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyCaption: { fontSize: 7, lineHeight: 10 }, stickyButton: { minHeight: 38, paddingHorizontal: 10, borderRadius: 7, alignSelf: 'center' }, stickyButtonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, stickyButtonText: { fontSize: 9, fontWeight: '800' },
});
