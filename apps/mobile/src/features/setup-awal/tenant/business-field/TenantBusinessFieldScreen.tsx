import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest, fetchTenantOnboarding } from '@/lib/api';
import { hasAcceptedTenantTerms, loadTenantStoreDraft, saveTenantStoreDraft } from '@/lib/auth-flow-storage';
import { getIcon } from '@/constants/icons';
import { useTheme } from '@/theme';
import { TenantSetupStepper } from '../components/TenantSetupStepper';

const unwrap = (value: any) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
type BusinessField = { id: string; name: string; description: string; features: string[]; icon?: string | null };

export default function TenantBusinessFieldScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [fields, setFields] = useState<BusinessField[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedName, setSelectedName] = useState('');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('yearly');
  const [pricing, setPricing] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    let active = true;
    if (!token) { router.replace('/login'); return; }
    setLoading(true);
    Promise.all([
      apiRequest<any>('/master/public/business-fields', token),
      apiRequest<any>('/master/pricing-bidang-usaha', token),
      loadTenantStoreDraft(),
      fetchTenantOnboarding(token).catch(() => ({ application: null })),
      hasAcceptedTenantTerms(),
    ]).then(([body, pricingBody, draft, onboarding, accepted]) => {
      if (!active) return;
      if (!accepted) { router.replace('/tenant/tenant-select' as any); return; }
      const application = onboarding?.application;
      if (application?.status === 'WAITING_PAYMENT') { router.replace('/setup-awal/step5-payment/method' as any); return; }
      if (application?.status === 'WAITING_VERIFICATION' || application?.status === 'PENDING') { router.replace('/setup-awal/tenant-waiting-approval'); return; }
      if (application?.status === 'APPROVED' && application.tenant_id) { router.replace(`/dashboard/${application.tenant_id}` as any); return; }
      const options: BusinessField[] = unwrap(body).map((item: any) => ({
        id: String(item.id),
        name: item.nama || item.name || 'Bidang usaha',
        description: item.description || item.keterangan || 'Fitur usaha disesuaikan dengan bidang yang dipilih.',
        features: unwrap(item.menus)
          .filter((menu: any) => menu.is_active !== false && menu.is_visible !== false)
          .sort((a: any, b: any) => Number(a.order_number || 0) - Number(b.order_number || 0))
          .slice(0, 3)
          .map((menu: any) => menu.label || menu.nama || menu.name)
          .filter(Boolean),
        icon: item.icon,
      }));
      setFields(options);
      setPricing(unwrap(pricingBody));
      if (draft.billing_period === 'monthly' || draft.billing_period === 'yearly') setBillingPeriod(draft.billing_period);
      const chosen = draft.bidang_usaha_id || (application?.status === 'REJECTED' ? application.bidang_usaha_id : '');
      const chosenName = draft.bidang_usaha_name || (application?.status === 'REJECTED' ? application.bidang_usaha_name : '');
      if (chosen) {
        setSelectedId(String(chosen));
        setSelectedName(chosenName || options.find((option) => option.id === String(chosen))?.name || '');
      }
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Daftar bidang usaha gagal dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]));

  const continueToStore = async () => {
    if (!token) { router.replace('/login'); return; }
    if (!selectedId) { setError('Pilih satu bidang usaha untuk melanjutkan.'); return; }
    if (!selectedPrice || amount <= 0) { setError('Harga bidang usaha untuk periode yang dipilih belum tersedia.'); return; }
    setBusy(true); setError('');
    try {
      const draft = await loadTenantStoreDraft();
      const label = fields.find((option) => option.id === selectedId)?.name || selectedName;
      await saveTenantStoreDraft({ ...draft, bidang_usaha_id: selectedId, bidang_usaha_name: label, billing_period: billingPeriod });
      router.push('/setup-awal/tenant-create' as any);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Pilihan bidang usaha gagal disimpan.'); }
    finally { setBusy(false); }
  };

  const selectedPrice = pricing.find((item) => String(item.bidang_usaha_id) === selectedId && String(item.billing_cycle).toUpperCase() === (billingPeriod === 'monthly' ? 'MONTHLY' : 'YEARLY') && item.is_active !== false);
  const selectedBusinessField = fields.find((field) => field.id === selectedId);
  const amount = Number(selectedPrice?.final_price ?? selectedPrice?.price ?? 0);
  const formattedAmount = `Rp ${amount.toLocaleString('id-ID')}`;

  return <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: tokens.background }]}>
    <TenantSetupStepper currentStep={1} />
    <View style={styles.pageHeading}>
      <Text style={[styles.title, { color: palette.primary }]}>{selectedBusinessField?.name || selectedName || 'Pilih bidang usaha'}</Text>
      <Text style={[styles.subtitle, { color: tokens.textSoft }]}>{selectedId ? 'Bidang usaha pilihan Anda.' : 'Ketuk satu bidang usaha yang sesuai untuk toko Anda.'}</Text>
    </View>
    {loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /></View> : <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.periodSection}>
        <View style={styles.periodHeading}>
          <Text style={[styles.cardTitle, { color: tokens.foreground }]}>Periode berlangganan</Text>
          <Text style={[styles.helper, { color: tokens.textSoft }]}>Harga menyesuaikan periode yang dipilih.</Text>
        </View>
        <View style={styles.periodRow}>
          <AppButton title="Bulanan" variant={billingPeriod === 'monthly' ? 'primary' : 'outline'} size="small" onPress={() => setBillingPeriod('monthly')} style={styles.periodButton} />
          <AppButton title="Tahunan" variant={billingPeriod === 'yearly' ? 'primary' : 'outline'} size="small" onPress={() => setBillingPeriod('yearly')} style={styles.periodButton} />
        </View>
      </View>

      <View style={styles.listHeading}>
        <View style={styles.listHeadingCopy}>
          <Text style={[styles.cardTitle, { color: tokens.foreground }]}>Bidang usaha tersedia</Text>
          <Text style={[styles.helper, { color: tokens.textSoft }]}>Geser kartu untuk melihat pilihan.</Text>
        </View>
        {!!selectedName && <Text style={[styles.selectedCount, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>1 dipilih</Text>}
      </View>
      {fields.length === 0
        ? <AppCard style={styles.emptyCard}><Text style={[styles.helper, { color: tokens.textSoft }]}>{error || 'Belum ada bidang usaha aktif.'}</Text></AppCard>
        : <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.fieldList} keyboardShouldPersistTaps="handled">
          {fields.map((field) => {
            const selected = selectedId === field.id;
            const FieldIcon = getIcon(field.icon);
            return <Pressable key={field.id} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => { setSelectedId(field.id); setSelectedName(field.name); setError(''); }} style={({ pressed }) => [styles.fieldCardWrap, { opacity: pressed ? 0.85 : 1 }]}>
              <AppCard style={[styles.fieldCard, { backgroundColor: selected ? tokens.primarySoft : tokens.card, borderColor: selected ? palette.primary : tokens.border }]}>
                <View style={[styles.fieldIcon, { backgroundColor: selected ? tokens.card : tokens.surfaceSoft }]}><FieldIcon size={19} color={palette.primary} /></View>
                {selected && <Text style={[styles.selectedBadge, { color: palette.primary, backgroundColor: tokens.card }]}>✓ Dipilih</Text>}
                <Text numberOfLines={2} style={[styles.fieldName, { color: tokens.foreground }]}>{field.name}</Text>
                <Text numberOfLines={4} style={[styles.fieldDescription, { color: tokens.textSoft }]}>{field.description}</Text>
                {field.features.length > 0 && <View style={styles.features}>{field.features.map((feature) => <Text key={feature} numberOfLines={1} style={[styles.feature, { color: tokens.textSoft }]}>• {feature}</Text>)}</View>}
                <View style={[styles.fieldPrice, { borderTopColor: tokens.borderSoft }]}>
                  <Text style={[styles.noteLabel, { color: palette.primary }]}>{billingPeriod === 'monthly' ? 'PER BULAN' : 'PER TAHUN'}</Text>
                  <Text style={[styles.fieldPriceValue, { color: tokens.foreground }]}>{selectedId === field.id ? (selectedPrice ? formattedAmount : 'Harga belum tersedia') : (() => {
                    const price = pricing.find((item) => String(item.bidang_usaha_id) === field.id && String(item.billing_cycle).toUpperCase() === (billingPeriod === 'monthly' ? 'MONTHLY' : 'YEARLY') && item.is_active !== false);
                    const value = Number(price?.final_price ?? price?.price ?? 0);
                    return value > 0 ? `Rp ${value.toLocaleString('id-ID')}` : 'Harga belum tersedia';
                  })()}</Text>
                </View>
              </AppCard>
            </Pressable>;
          })}
        </ScrollView>}
      {!!error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text>}
    </ScrollView>}
    <AppStickyActionCard style={styles.footerCard}>
      <AppButton title="Kembali" variant="outline" size="small" onPress={() => router.replace('/tenant/tenant-select' as any)} style={styles.button} />
      <AppButton title="Lanjutkan" size="small" disabled={!selectedId || !selectedPrice || loading || busy} loading={busy} onPress={() => void continueToStore()} style={styles.button} />
    </AppStickyActionCard>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, pageHeading: { paddingHorizontal: 17, paddingTop: 10, paddingBottom: 4, gap: 3 }, title: { fontSize: 18, fontWeight: '800' },
  subtitle: { fontSize: 11, lineHeight: 16 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 12, gap: 14 }, cardTitle: { fontSize: 13, fontWeight: '800' },
  helper: { fontSize: 11, lineHeight: 17 }, periodSection: { gap: 9 }, periodHeading: { gap: 2 },
  periodRow: { flexDirection: 'row', gap: 8 }, periodButton: { flex: 1 },
  noteLabel: { fontSize: 9, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  listHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }, listHeadingCopy: { flex: 1, gap: 2 }, selectedCount: { overflow: 'hidden', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, fontSize: 9, fontWeight: '800' },
  fieldList: { gap: 11, paddingRight: 14, paddingBottom: 5 }, fieldCardWrap: { width: 244 }, fieldCard: { minHeight: 244, gap: 9, padding: 12 }, fieldIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, fieldIconText: { fontSize: 16, fontWeight: '900' }, selectedBadge: { position: 'absolute', top: 12, right: 12, overflow: 'hidden', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4, fontSize: 8, fontWeight: '900' }, fieldName: { fontSize: 13, fontWeight: '800', minHeight: 34 }, fieldDescription: { flex: 1, fontSize: 10, lineHeight: 15 }, features: { gap: 3 }, feature: { fontSize: 9, lineHeight: 13 }, fieldPrice: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, gap: 3 }, fieldPriceValue: { fontSize: 13, fontWeight: '900' }, emptyCard: { minHeight: 86, justifyContent: 'center' },
  error: { fontSize: 11, lineHeight: 16 }, footerCard: { flexDirection: 'row', gap: 9, marginHorizontal: 6, marginBottom: 2 }, button: { flex: 1, minHeight: 41 },
});
