//===============================================================================
//apps\mobile\src\features\tenant-unit\customers\components\CustomerFormSheet.tsx
//===============================================================================
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppCheckbox } from '@/components/ui/forms/AppCheckbox';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import { useCustomerTypes } from '../hooks/useCustomerTypes';
import { EMPTY_CUSTOMER_FORM, type Customer, type CustomerFormValues, type CustomerMode, type CustomerTypeOption, type CustomerUnit } from '../types/customer.types';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (values: CustomerFormValues, unitUuid: string | null) => Promise<void>;
  initialCustomer: Customer | null;
  mode: CustomerMode;
  ownerName: string;
  token: string;
  tenantId?: string | null;
  companyId?: string | null;
  units: CustomerUnit[];
  defaultUnitUuid?: string | null;
  saving: boolean;
};

const text = (value?: string | null) => value ?? '';

function valueFromCustomer(customer: Customer | null): CustomerFormValues {
  if (!customer) return { ...EMPTY_CUSTOMER_FORM, document_urls: [] };
  return {
    ...EMPTY_CUSTOMER_FORM,
    name: text(customer.name), legal_name: text(customer.legal_name), phone: text(customer.phone), email: text(customer.email), address: text(customer.address), code: text(customer.code),
    customer_type_id: text(customer.customer_type_id ?? customer.customer_type?.id), npwp: text(customer.npwp), nib: text(customer.nib),
    pic_name: text(customer.pic_name), pic_phone: text(customer.pic_phone), bank_name: text(customer.bank_name), bank_account: text(customer.bank_account), bank_account_name: text(customer.bank_account_name),
    document_urls: customer.document_urls ?? [], tags: customer.tags ?? null, notes: text(customer.notes), is_active: customer.is_active !== false,
    is_default: customer.is_default === true, is_company: customer.is_company === true, anggota_id: text(customer.anggota_id), source: text(customer.source) || 'manual',
    birth_date: text(customer.birth_date), established_date: text(customer.established_date), gender: text(customer.gender),
  };
}

export function CustomerFormSheet({ visible, onClose, onSubmit, initialCustomer, mode, ownerName, token, tenantId, companyId, units, defaultUnitUuid, saving }: Props) {
  const { palette, tokens } = useTheme();
  const [form, setForm] = useState<CustomerFormValues>(() => valueFromCustomer(initialCustomer));
  const [unitUuid, setUnitUuid] = useState<string | null>(initialCustomer?.unit_uuid ?? defaultUnitUuid ?? null);
  const [submitError, setSubmitError] = useState('');
  const editing = Boolean(initialCustomer);
  const typeData = useCustomerTypes({ token, mode, tenantId, companyId, unitUuid: mode === 'TENANT' ? null : unitUuid, enabled: visible && (mode === 'TENANT' ? Boolean(tenantId) : Boolean(companyId) && (mode !== 'COMPANY' || Boolean(unitUuid))) });

  useEffect(() => {
    if (!visible) return;
    setForm(valueFromCustomer(initialCustomer));
    setUnitUuid(initialCustomer?.unit_uuid ?? defaultUnitUuid ?? null);
    setSubmitError('');
  }, [defaultUnitUuid, initialCustomer, visible]);

  const typeOptions = useMemo(() => typeData.types.filter((type) => type.is_active !== false || type.id === form.customer_type_id).map((type: CustomerTypeOption) => ({
    value: type.id,
    label: type.code ? `${type.name} (${type.code})` : type.name,
    description: [type.description, Number(type.credit_limit) > 0 ? `Limit ${formatCurrency(Number(type.credit_limit))}` : ''].filter(Boolean).join(' · '),
  })), [form.customer_type_id, typeData.types]);
  const selectedType = typeData.types.find((type) => type.id === form.customer_type_id);
  const unitOptions = useMemo(() => units.map((unit) => ({ value: unit.id, label: unit.nama_unit || 'Unit usaha', description: unit.kode_unit || 'Unit company' })), [units]);
  const update = <K extends keyof CustomerFormValues>(key: K, value: CustomerFormValues[K]) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    setSubmitError('');
    if (!form.name.trim()) { setSubmitError('Nama customer wajib diisi.'); return; }
    if (!form.phone.trim()) { setSubmitError('Nomor HP wajib diisi.'); return; }
    if (!form.customer_type_id) { setSubmitError('Customer Type wajib dipilih.'); return; }
    if (mode !== 'TENANT' && !unitUuid) { setSubmitError('Pilih unit usaha pemilik customer.'); return; }
    try {
      await onSubmit({ ...form, name: form.name.trim(), phone: form.phone.trim(), tags: form.tags ?? null }, mode === 'TENANT' ? null : unitUuid);
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : 'Data customer gagal disimpan.');
    }
  };

  return <AppBottomSheet
    visible={visible}
    onClose={onClose}
    title={editing ? 'Ubah Customer' : 'Tambah Customer'}
    subtitleNumberOfLines={1}
    subtitle={<><Text style={{ fontSize: 9 }}>Data Customer </Text><Text style={{ color: tokens.foreground, fontSize: 10, fontWeight: '800' }}>{ownerName || 'Pemilik usaha'}</Text></>}
    closeLabel="Tutup form customer"
    scrollable
    maxHeight="94%"
    sheetStyle={styles.sheet}
    contentContainerStyle={styles.formBody}
    stickyFooter={<AppFormActions onCancel={onClose} onSubmit={() => void submit()} cancelDisabled={saving} submitting={saving} />}
  >
    <View style={styles.fields}>
      {mode === 'COMPANY' && <AppSearchableSelect label="Unit usaha" required placeholder="Pilih unit usaha" searchPlaceholder="Cari unit usaha…" options={unitOptions} value={unitUuid} onValueChange={(value) => { setUnitUuid(value); setForm((current) => ({ ...current, customer_type_id: '' })); }} />}
      {mode === 'UNIT' && <AppCard padding={11} radius={7} tone="soft"><Text style={[styles.contextLabel, { color: tokens.textSoft }]}>UNIT USAHA</Text><Text style={[styles.contextValue, { color: tokens.foreground }]}>{units.find((unit) => unit.id === unitUuid)?.nama_unit || 'Unit aktif'}</Text></AppCard>}

      <SectionTitle title="Identitas customer" note="Informasi utama untuk transaksi dan komunikasi." />
      <View style={styles.row}>
        <View style={styles.half}><AppTextInput label="Nama customer" required value={form.name} onChangeText={(value) => update('name', value)} placeholder="Nama lengkap atau nama usaha" autoCapitalize="words" /></View>
        <View style={styles.half}><AppTextInput label="Kode customer" value={form.code} onChangeText={(value) => update('code', value)} placeholder="Opsional" autoCapitalize="characters" /></View>
      </View>
      <AppCheckbox checked={form.is_company} onChange={(value) => update('is_company', value)} label={<Text style={[styles.checkboxLabel, { color: tokens.foreground }]}>Customer berbentuk perusahaan atau badan usaha</Text>} />
      {form.is_company && <AppTextInput label="Nama legal perusahaan" value={form.legal_name} onChangeText={(value) => update('legal_name', value)} placeholder="Sesuai dokumen legal" />}
      <View style={styles.row}>
        <View style={styles.half}><AppTextInput label="Nomor HP" required value={form.phone} onChangeText={(value) => update('phone', value)} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" /></View>
        <View style={styles.half}><AppTextInput label="Email" value={form.email} onChangeText={(value) => update('email', value)} placeholder="nama@email.com" keyboardType="email-address" autoCapitalize="none" /></View>
      </View>
      <AppTextArea label="Alamat" value={form.address} onChangeText={(value) => update('address', value)} placeholder="Alamat customer" minHeight={74} />

      <SectionTitle title="Tipe & pengaturan" note="Tipe customer menjadi acuan diskon dan limit kredit." />
      <AppSearchableSelect label="Customer Type" required placeholder={typeData.loading ? 'Memuat tipe customer…' : 'Pilih tipe customer'} searchPlaceholder="Cari tipe customer…" emptyMessage={typeData.error || 'Belum ada tipe customer yang tersedia untuk scope ini.'} helperText={typeData.error || undefined} options={typeOptions} value={form.customer_type_id} disabled={typeData.loading || (mode === 'COMPANY' && !unitUuid)} onValueChange={(value) => update('customer_type_id', value)} />
      {selectedType && <AppCard padding={9} radius={6} tone="soft" style={styles.typeSummary}><Text style={[styles.typeName, { color: tokens.foreground }]}>{selectedType.name}</Text><View style={styles.typeFacts}><TypeFact label="Diskon" value={`${Number(selectedType.default_discount ?? 0).toFixed(2)}%`} /><TypeFact label="Limit kredit" value={formatCurrency(Number(selectedType.credit_limit ?? 0))} /><TypeFact label="Termin" value={`${Number(selectedType.payment_term ?? 0)} hari`} /></View></AppCard>}
      <AppCheckbox checked={form.is_active} onChange={(value) => update('is_active', value)} label={<Text style={[styles.checkboxLabel, { color: tokens.foreground }]}>Customer aktif dan dapat digunakan pada transaksi</Text>} />
      <AppCheckbox checked={form.is_default} onChange={(value) => update('is_default', value)} label={<Text style={[styles.checkboxLabel, { color: tokens.foreground }]}>Jadikan customer default</Text>} />

      <SectionTitle title="Legalitas & PIC" note="Isi bila relevan untuk profil bisnis customer." />
      <View style={styles.row}>
        <View style={styles.half}><AppTextInput label="NPWP" value={form.npwp} onChangeText={(value) => update('npwp', value)} placeholder="Nomor NPWP" /></View>
        <View style={styles.half}><AppTextInput label="NIB" value={form.nib} onChangeText={(value) => update('nib', value)} placeholder="Nomor NIB" /></View>
      </View>
      <View style={styles.row}>
        <View style={styles.half}><AppTextInput label="Nama PIC" value={form.pic_name} onChangeText={(value) => update('pic_name', value)} placeholder="Nama penanggung jawab" /></View>
        <View style={styles.half}><AppTextInput label="HP PIC" value={form.pic_phone} onChangeText={(value) => update('pic_phone', value)} placeholder="Nomor HP PIC" keyboardType="phone-pad" /></View>
      </View>
      {!form.is_company && <View style={styles.row}>
        <View style={styles.half}><AppDatePicker label="Tanggal lahir" value={form.birth_date} onChange={(value) => update('birth_date', value)} placeholder="Pilih tanggal lahir" /></View>
        <View style={styles.half}><AppSearchableSelect label="Jenis kelamin" placeholder="Pilih" options={[{ value: 'MALE', label: 'Laki-laki' }, { value: 'FEMALE', label: 'Perempuan' }]} value={form.gender} onValueChange={(value) => update('gender', value)} /></View>
      </View>}
      {form.is_company && <AppDatePicker label="Tanggal berdiri" value={form.established_date} onChange={(value) => update('established_date', value)} placeholder="Pilih tanggal berdiri" />}

      <SectionTitle title="Pembayaran & catatan" note="Informasi ini membantu proses administrasi customer." />
      <View style={styles.row}>
        <View style={styles.half}><AppTextInput label="Nama bank" value={form.bank_name} onChangeText={(value) => update('bank_name', value)} placeholder="Bank" /></View>
        <View style={styles.half}><AppTextInput label="Nomor rekening" value={form.bank_account} onChangeText={(value) => update('bank_account', value)} placeholder="Nomor rekening" keyboardType="number-pad" /></View>
      </View>
      <AppTextInput label="Nama pemilik rekening" value={form.bank_account_name} onChangeText={(value) => update('bank_account_name', value)} placeholder="Nama sesuai rekening" />
      <AppTextInput label="Tag" value={(form.tags ?? []).join(', ')} onChangeText={(value) => update('tags', value.split(',').map((tag) => tag.trim()).filter(Boolean))} placeholder="Pisahkan tag dengan koma" />
      <AppTextArea label="Catatan internal" value={form.notes} onChangeText={(value) => update('notes', value)} placeholder="Catatan untuk tim Anda" minHeight={80} />
      {form.document_urls.length > 0 && <AppCard padding={11} radius={7} tone="soft"><Text style={[styles.contextLabel, { color: tokens.textSoft }]}>DOKUMEN TERSIMPAN</Text><Text style={[styles.contextValue, { color: tokens.foreground }]}>{form.document_urls.length} dokumen akan tetap terhubung ke customer.</Text></AppCard>}
      {!!submitError && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{submitError}</Text>}
    </View>
  </AppBottomSheet>;
}

function SectionTitle({ title, note }: { title: string; note: string }) {
  const { tokens } = useTheme();
  return <View style={[styles.sectionHeading, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.sectionNote, { color: tokens.textSoft }]}>{note}</Text></View>;
}

function TypeFact({ label, value }: { label: string; value: string }) {
  const { tokens } = useTheme();
  return <View style={styles.typeFact}><Text style={[styles.typeFactLabel, { color: tokens.textSoft }]}>{label}</Text><Text numberOfLines={1} style={[styles.typeFactValue, { color: tokens.foreground }]}>{value}</Text></View>;
}

function formatCurrency(value: number) { return `Rp ${new Intl.NumberFormat('id-ID').format(value)}`; }

const styles = StyleSheet.create({
  sheet: { paddingHorizontal: 14, borderTopLeftRadius: 17, borderTopRightRadius: 17 },
  formBody: { paddingTop: 8, paddingBottom: 20 }, fields: { gap: 13 }, row: { flexDirection: 'column', alignItems: 'stretch', gap: 10 }, half: { width: '100%', minWidth: 0 },
  sectionHeading: { gap: 2, marginTop: 4, paddingBottom: 3, borderBottomWidth: StyleSheet.hairlineWidth }, sectionTitle: { fontSize: 12, fontWeight: '800' }, sectionNote: { fontSize: 9, lineHeight: 13 },
  checkboxLabel: { fontSize: 11, lineHeight: 16, fontWeight: '600' }, contextLabel: { fontSize: 8, letterSpacing: 0.8, fontWeight: '800' }, contextValue: { marginTop: 3, fontSize: 11, fontWeight: '700' },
  typeSummary: { gap: 7 }, typeName: { fontSize: 10, fontWeight: '800' }, typeFacts: { flexDirection: 'row', gap: 7 }, typeFact: { flex: 1, minWidth: 0, gap: 2 }, typeFactLabel: { fontSize: 8 }, typeFactValue: { fontSize: 9, fontWeight: '700' },
  error: { fontSize: 11, lineHeight: 16 },
});
