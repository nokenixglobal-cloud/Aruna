import { useCallback, useEffect, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppMapPicker } from '@/components/ui/common/AppMapPicker';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { IdentityProgressStepper } from '@/components/profile/IdentityProgressStepper';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest } from '@/lib/api';
import { useTheme } from '@/theme';

type Address = {
  id: string;
  label?: string;
  recipient_name?: string;
  phone?: string;
  address_line?: string;
  rt_rw?: string;
  village?: string;
  district?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  latitude?: number | null;
  longitude?: number | null;
  delivery_notes?: string;
  is_primary?: boolean;
};

type AddressForm = {
  label: string;
  recipient_name: string;
  phone: string;
  address_line: string;
  rt_rw: string;
  village: string;
  district: string;
  city: string;
  province: string;
  postal_code: string;
  latitude: number | null;
  longitude: number | null;
  delivery_notes: string;
};

const emptyForm: AddressForm = {
  label: 'Rumah', recipient_name: '', phone: '', address_line: '', rt_rw: '', village: '', district: '', city: '', province: '', postal_code: '', latitude: null, longitude: null, delivery_notes: '',
};

function formatAddress(address: Address) {
  return [address.address_line, address.rt_rw, address.village, address.district, address.city, address.province, address.postal_code]
    .filter(Boolean).join(', ');
}

export default function ShippingAddressScreen() {
  const { token } = useAuth();
  const { next: rawNext } = useLocalSearchParams<{ next?: string | string[] }>();
  const next = Array.isArray(rawNext) ? rawNext[0] : rawNext;
  const { palette, tokens } = useTheme();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressForm>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!token) { router.replace('/login'); return; }
    setLoading(true);
    setError('');
    try {
      const [payload, profile] = await Promise.all([
        apiRequest<Address[] | { data?: Address[] }>('/user/addresses', token),
        apiRequest<any>('/user/profile', token),
      ]);
      const rows = Array.isArray(payload) ? payload : payload?.data ?? [];
      setAddresses(rows);
      const primary = rows.find((address) => address.is_primary) || rows[0];
      setSelectedId((current) => current && rows.some((address) => address.id === current) ? current : primary?.id || '');
      if (rows.length === 0) {
        setForm({
          ...emptyForm,
          recipient_name: profile.full_name || profile.nama_lengkap || '',
          phone: String(profile.phone || profile.no_hp || '').replace(/\D/g, ''),
          address_line: profile.address || profile.alamat_rumah || '',
          city: profile.kabupaten_name || profile.kabupaten || '',
          province: profile.provinsi_name || profile.provinsi || '',
        });
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Alamat pengiriman gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const selectedAddress = useMemo(() => addresses.find((address) => address.id === selectedId) || null, [addresses, selectedId]);
  const isAddressComplete = (address: Address | AddressForm | null | undefined) => Boolean(
    (address?.recipient_name || '').trim().length >= 2 &&
    (address?.phone || '').replace(/\D/g, '').length >= 6 &&
    (address?.address_line || '').trim().length >= 8 &&
    address.village?.trim() && address.district?.trim() && address.city?.trim() && address.province?.trim() &&
    /^\d{5}$/.test(address.postal_code || '') &&
    address.latitude != null && Number.isFinite(Number(address.latitude)) &&
    address.longitude != null && Number.isFinite(Number(address.longitude))
  );
  const selectedAddressReady = isAddressComplete(selectedAddress);
  const resume = next?.startsWith('/') && !next.startsWith('//') ? next : '/tenant/open';
  const completeStep = () => router.replace({ pathname: '/profile/data-diri/selesai', params: { next: resume } } as any);
  const backToBiodata = () => router.replace({ pathname: '/profile/data-diri/biodata-pribadi', params: { next: resume } } as any);
  const updateForm = (key: keyof AddressForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const addAddress = () => {
    setEditingId(null);
    setForm({ ...emptyForm, ...(addresses.length === 0 ? form : {}) });
    setError('');
    setShowForm(true);
  };

  const editAddress = (address: Address) => {
    setEditingId(address.id);
    setForm({
      label: address.label || 'Rumah', recipient_name: address.recipient_name || '', phone: address.phone || '',
      address_line: address.address_line || '', rt_rw: address.rt_rw || '', village: address.village || '', district: address.district || '',
      city: address.city || '', province: address.province || '', postal_code: address.postal_code || '',
      latitude: address.latitude == null ? null : Number(address.latitude), longitude: address.longitude == null ? null : Number(address.longitude),
      delivery_notes: address.delivery_notes || '',
    });
    setError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setError('');
  };

  const formReady = isAddressComplete(form);

  const saveAddress = async () => {
    if (form.recipient_name.trim().length < 2) { setError('Nama penerima minimal 2 karakter.'); return; }
    if (form.phone.replace(/\D/g, '').length < 6) { setError('Nomor HP penerima minimal 6 angka.'); return; }
    if (form.address_line.trim().length < 8) { setError('Alamat jalan/nomor rumah minimal 8 karakter.'); return; }
    if (!form.village.trim() || !form.district.trim() || !form.city.trim() || !form.province.trim()) { setError('Lengkapi desa/kelurahan, kecamatan, kota/kabupaten, dan provinsi.'); return; }
    if (!/^\d{5}$/.test(form.postal_code)) { setError('Masukkan kode pos lengkap 5 digit.'); return; }
    if (form.latitude == null || form.longitude == null) { setError('Pilih titik lokasi alamat pada peta terlebih dahulu.'); return; }
    if (!token) { router.replace('/login'); return; }
    setSaving(true);
    setError('');
    try {
      await apiRequest(editingId ? `/user/addresses/${editingId}` : '/user/addresses', token, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, country: 'Indonesia', is_primary: editingId ? Boolean(addresses.find((item) => item.id === editingId)?.is_primary) : addresses.length === 0 }),
      });
      closeForm();
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Alamat pengiriman gagal disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const continueFlow = async () => {
    if (!selectedAddressReady || !selectedAddress) { setError('Pilih atau lengkapi alamat utama, termasuk kode pos dan titik lokasi.'); return; }
    if (!token) { router.replace('/login'); return; }
    setSaving(true);
    setError('');
    try {
      if (!selectedAddress.is_primary) {
        await apiRequest(`/user/addresses/${selectedAddress.id}/set-primary`, token, { method: 'PUT' });
      }
      completeStep();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Alamat utama gagal diperbarui.');
    } finally {
      setSaving(false);
    }
  };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <IdentityProgressStepper activeStep="address" profileComplete={true} shippingAddressComplete={selectedAddressReady} nextPath={resume} />
      <AppCard style={styles.card}>
        <View style={styles.headingRow}>
          <View style={[styles.iconBox, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'shippingbox', android: 'local_shipping', web: 'local_shipping' }} size={18} tintColor={palette.primary} /></View>
          <View style={styles.headingCopy}>
            <Text style={[styles.eyebrow, { color: palette.primary }]}>STEP 3 · ALAMAT PENGIRIMAN</Text>
            <Text style={[styles.title, { color: tokens.foreground }]}>Pilih alamat utama</Text>
            <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Alamat ini digunakan sebagai tujuan utama pengiriman. Anda dapat menyimpan beberapa alamat.</Text>
          </View>
        </View>
        {loading ? <ActivityIndicator color={palette.primary} /> : <>
          <View style={styles.sectionHeading}>
            <View><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Alamat tersimpan</Text><Text style={[styles.subtitle, { color: tokens.textSoft }]}>{addresses.length} alamat</Text></View>
            <AppButton title="Alamat Pengiriman" size="small" variant="outline" onPress={addAddress}>
              <View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor={palette.primary} /><Text style={[styles.outlineButtonText, { color: palette.primary }]}>Alamat Pengiriman</Text></View>
            </AppButton>
          </View>
          {addresses.length === 0 ? <View style={[styles.empty, { borderColor: tokens.border, backgroundColor: tokens.surfaceSoft }]}>
            <SymbolView name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }} size={22} tintColor={palette.primary} />
            <Text style={[styles.emptyTitle, { color: tokens.foreground }]}>Belum ada alamat pengiriman</Text>
            <Text style={[styles.subtitle, { color: tokens.textSoft, textAlign: 'center' }]}>Tambahkan alamat untuk menentukan tujuan utama pengiriman.</Text>
          </View> : <View style={styles.addressList}>
            {addresses.map((address) => {
              const selected = address.id === selectedId;
              const addressComplete = isAddressComplete(address);
              return <Pressable key={address.id} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => setSelectedId(address.id)} style={[styles.addressItem, { borderColor: selected ? palette.primary : tokens.border, backgroundColor: selected ? tokens.primarySoft : tokens.surfaceSoft }]}>
                <View style={[styles.radio, { borderColor: selected ? palette.primary : tokens.border }]}>{selected && <View style={[styles.radioDot, { backgroundColor: palette.primary }]} />}</View>
                <View style={styles.addressCopy}>
                  <View style={styles.addressTitleRow}>
                    <Text style={[styles.addressTitle, { color: tokens.foreground }]}>{address.label || 'Alamat'}</Text>
                    {address.is_primary && <Text style={[styles.primaryBadge, { color: palette.success, backgroundColor: tokens.successSoft }]}>Utama</Text>}
                    {selected && !address.is_primary && <Text style={[styles.selectedBadge, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>Pilihan utama</Text>}
                    {!addressComplete && <Text style={[styles.incompleteBadge, { color: palette.warning, backgroundColor: tokens.surfaceSoft }]}>Perlu dilengkapi</Text>}
                  </View>
                  <Text style={[styles.addressMeta, { color: tokens.textSoft }]}>{[address.recipient_name, address.phone].filter(Boolean).join(' · ')}</Text>
                  <Text style={[styles.addressText, { color: tokens.textSoft }]}>{formatAddress(address)}</Text>
                  <View style={styles.rowActions}>
                    <Pressable accessibilityRole="button" accessibilityLabel={addressComplete ? 'Ubah data alamat' : 'Lengkapi data alamat'} onPress={(event) => { event.stopPropagation(); editAddress(address); }} hitSlop={7}><Text style={[styles.actionText, { color: palette.primary }]}>{addressComplete ? 'Ubah Data' : 'Lengkapi Data'}</Text></Pressable>
                    <Pressable onPress={(event) => { event.stopPropagation(); setSelectedId(address.id); }} hitSlop={7}><Text style={[styles.actionText, { color: selected ? palette.success : palette.primary }]}>{selected ? 'Dipilih' : 'Jadikan utama'}</Text></Pressable>
                  </View>
                </View>
              </Pressable>;
            })}
          </View>}
        </>}
        {!!error && !showForm && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text>}
      </AppCard>
    </ScrollView>

    <AppStickyActionCard style={styles.sticky}>
      <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Step 3 · Alamat Pengiriman</Text><Text style={[styles.stickyHint, { color: tokens.textSoft }]}>Alamat utama perlu kode pos dan titik lokasi sebelum melanjutkan.</Text></View>
      <View style={styles.stickyActions}>
        <AppButton title="Kembali" size="small" variant="outline" disabled={saving} onPress={backToBiodata} fullWidth style={styles.actionButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={14} tintColor={palette.primary} /><Text style={[styles.outlineButtonText, { color: palette.primary }]}>Kembali</Text></View></AppButton>
        <AppButton title="Lanjutkan" size="small" disabled={loading || saving || !selectedAddressReady} loading={saving} onPress={() => void continueFlow()} fullWidth style={styles.actionButton}><View style={styles.buttonContent}><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Lanjutkan</Text><SymbolView name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }} size={14} tintColor={palette.primaryForeground} /></View></AppButton>
      </View>
    </AppStickyActionCard>

    <AppBottomSheet
      visible={showForm}
      onClose={closeForm}
      title={editingId ? 'Ubah alamat pengiriman' : 'Alamat pengiriman baru'}
      subtitle="Isi data penerima dan alamat tujuan pengiriman."
      scrollable
      maxHeight="90%"
      contentContainerStyle={styles.sheetForm}
      stickyFooter={<AppStickyActionCard dockStyle={styles.sheetStickyDock} style={styles.sheetStickyCard} padding={7}>
        <View style={styles.sheetActions}>
          <AppButton title="Batal" size="medium" variant="outline" disabled={saving} onPress={closeForm} fullWidth style={styles.sheetButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'arrow.uturn.backward', android: 'refresh', web: 'refresh' }} size={15} tintColor={palette.primary} /><Text style={[styles.outlineButtonText, { color: palette.primary }]}>Batal</Text></View></AppButton>
          <AppButton title="Simpan Alamat" size="medium" disabled={!formReady || saving} loading={saving} onPress={() => void saveAddress()} fullWidth style={styles.sheetButton}><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Simpan Alamat</Text></AppButton>
        </View>
      </AppStickyActionCard>}
    >
      <View style={styles.form}>
        <AppTextInput label="Label alamat" value={form.label} onChangeText={(value) => updateForm('label', value)} placeholder="Rumah, kantor, atau lainnya" density="compact" />
        <AppTextInput label="Nama penerima" required value={form.recipient_name} onChangeText={(value) => updateForm('recipient_name', value)} placeholder="Nama penerima paket" density="compact" />
        <AppTextInput label="Nomor HP penerima" required value={form.phone} onChangeText={(value) => updateForm('phone', value.replace(/\D/g, ''))} placeholder="Nomor yang dapat dihubungi kurir" keyboardType="phone-pad" density="compact" />
        <AppTextInput label="Alamat lengkap" required value={form.address_line} onChangeText={(value) => updateForm('address_line', value)} placeholder="Nama jalan, nomor rumah, blok" multiline density="compact" />
        <AppTextInput label="RT / RW (opsional)" value={form.rt_rw} onChangeText={(value) => updateForm('rt_rw', value)} placeholder="Contoh: 001 / 002" density="compact" />
        <AppTextInput label="Desa / Kelurahan" required value={form.village} onChangeText={(value) => updateForm('village', value)} placeholder="Desa atau kelurahan" density="compact" />
        <AppTextInput label="Kecamatan" required value={form.district} onChangeText={(value) => updateForm('district', value)} placeholder="Kecamatan" density="compact" />
        <AppTextInput label="Kota / Kabupaten" required value={form.city} onChangeText={(value) => updateForm('city', value)} placeholder="Kota atau kabupaten" density="compact" />
        <AppTextInput label="Provinsi" required value={form.province} onChangeText={(value) => updateForm('province', value)} placeholder="Provinsi" density="compact" />
        <AppTextInput label="Kode pos" required value={form.postal_code} onChangeText={(value) => updateForm('postal_code', value.replace(/\D/g, '').slice(0, 5))} placeholder="5 digit kode pos" keyboardType="number-pad" maxLength={5} density="compact" />
        <View style={styles.mapField}>
          <Text style={[styles.mapLabel, { color: tokens.foreground }]}>Titik lokasi alamat <Text style={{ color: palette.danger }}>*</Text></Text>
          <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Ketuk peta atau geser pin ke lokasi alamat pengiriman.</Text>
          <AppMapPicker latitude={form.latitude} longitude={form.longitude} onChange={(latitude, longitude) => setForm((current) => ({ ...current, latitude, longitude }))} />
        </View>
        <AppTextInput label="Catatan kurir (opsional)" value={form.delivery_notes} onChangeText={(value) => updateForm('delivery_notes', value)} placeholder="Patokan atau instruksi tambahan" multiline density="compact" />
        {!!error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text>}
      </View>
    </AppBottomSheet>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flexGrow: 1, padding: 15, gap: 14, paddingBottom: 18 },
  card: { gap: 14 },
  headingRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headingCopy: { flex: 1, gap: 3 },
  eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  title: { fontSize: 15, fontWeight: '800' },
  subtitle: { fontSize: 10, lineHeight: 15 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 5 },
  sectionTitle: { fontSize: 12, fontWeight: '800' },
  addressList: { gap: 14, paddingTop: 5 },
  addressItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 13, padding: 13 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, marginTop: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 8, height: 8, borderRadius: 4 },
  addressCopy: { flex: 1, gap: 4 },
  addressTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  addressTitle: { fontSize: 11, fontWeight: '800' },
  primaryBadge: { overflow: 'hidden', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2, fontSize: 8, fontWeight: '800' },
  selectedBadge: { overflow: 'hidden', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2, fontSize: 8, fontWeight: '700' },
  incompleteBadge: { overflow: 'hidden', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2, fontSize: 8, fontWeight: '800' },
  addressMeta: { fontSize: 9 },
  addressText: { fontSize: 9, lineHeight: 14 },
  rowActions: { flexDirection: 'row', gap: 16, paddingTop: 3 },
  actionText: { fontSize: 9, fontWeight: '800' },
  empty: { borderWidth: StyleSheet.hairlineWidth, borderStyle: 'dashed', borderRadius: 12, padding: 18, alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 12, fontWeight: '800' },
  error: { fontSize: 10, lineHeight: 15 },
  buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  outlineButtonText: { fontSize: 10, fontWeight: '800' },
  sticky: { flexDirection: 'column', alignItems: 'stretch', gap: 8 },
  stickyCopy: { minWidth: 0, gap: 2 },
  stickyActions: { flexDirection: 'row', gap: 8 },
  actionButton: { flex: 1, minWidth: 0 },
  stickyTitle: { fontSize: 11, fontWeight: '800' },
  stickyHint: { fontSize: 9, lineHeight: 13 },
  buttonText: { fontSize: 10, fontWeight: '800' },
  form: { gap: 12 }, mapField: { gap: 7 }, mapLabel: { fontSize: 10, fontWeight: '700' },
  sheetForm: { paddingBottom: 12 },
  sheetActions: { flexDirection: 'row', gap: 9 },
  sheetButton: { flex: 1, minWidth: 0 },
  sheetStickyDock: { paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0 },
  sheetStickyCard: { minHeight: 0, flexDirection: 'column', paddingHorizontal: 7, paddingVertical: 7 },
});
