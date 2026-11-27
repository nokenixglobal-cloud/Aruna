//===============================================================================================
//apps\mobile\src\features\company\company-profile\kepemilikan\screens\CompanyOwnershipScreen.tsx
//===============================================================================================
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { CompanyProfilePageFrame } from '../../components/CompanyProfilePageFrame';
import { useCompanyOwners } from '../hooks/useCompanyOwners';
import { EMPTY_COMPANY_OWNER, type CompanyOwnerForm } from '../types/company-owner.types';

export function CompanyOwnershipScreen() {
  const { token, user } = useAuth(); const { palette, tokens } = useTheme();
  const companyId = String(user?.company_id ?? user?.company_uuid ?? '').trim();
  const data = useCompanyOwners(token, companyId);
  const [formOpen, setFormOpen] = useState(false); const [form, setForm] = useState<CompanyOwnerForm>(EMPTY_COMPANY_OWNER);
  const back = () => router.replace('/dashboard/company/company-profile' as any);
  const formValid = form.name.trim().length > 0 && /^\d{16}$/.test(form.identityNumber) && Boolean(form.birthDate) && (!form.npwp.trim() || /^\d{16}$/.test(form.npwp));
  const save = async () => { if (!formValid) return; if (await data.create(form)) { setForm(EMPTY_COMPANY_OWNER); setFormOpen(false); } };
  const remove = (id: string, name: string) => Alert.alert('Hapus pemilik?', `${name} akan dihapus dari data kepemilikan.`, [{ text: 'Batal', style: 'cancel' }, { text: 'Hapus', style: 'destructive', onPress: () => { void data.remove(id); } }]);
  return <CompanyProfilePageFrame title="Kepemilikan" subtitle="Pemilik dan peran dalam perusahaan" onBack={back} onRefresh={() => void data.reload(true)} refreshing={data.refreshing} stickyFooter={companyId ? <AppStickyActionCard dockStyle={{ paddingBottom: 5 }} style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Kelola pemilik</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Tambahkan pemilik perusahaan.</Text></View><AppButton title="Tambah Pemilik" size="small" onPress={() => { setForm(EMPTY_COMPANY_OWNER); setFormOpen(true); }}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah</Text></View></AppButton></AppStickyActionCard> : undefined}>
    {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat pemilik perusahaan…</Text></View> : !companyId ? <AppEmptyState icon={{ ios: 'building.2', android: 'business', web: 'business' }} title="Company belum terhubung" description="Akun ini belum memiliki ID perusahaan untuk memuat kepemilikan." /> : <>
      {!!data.error && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.error, { color: palette.danger }]}>{data.error}</Text></AppCard>}
      <AppCard padding={11} radius={9} style={styles.summary}><View style={[styles.summaryIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'person.3', android: 'groups', web: 'groups' }} size={17} tintColor={palette.primary} /></View><View style={styles.summaryCopy}><Text style={[styles.summaryTitle, { color: tokens.foreground }]}>{data.owners.length} pemilik terdaftar</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Data pemilik perusahaan dan tanggung jawabnya.</Text></View></AppCard>
      {!data.owners.length && !data.error ? <AppEmptyState icon={{ ios: 'person.3', android: 'groups', web: 'groups' }} title="Belum ada data pemilik" description="Tambahkan pemilik untuk melengkapi informasi kepemilikan perusahaan." /> : <View style={styles.list}>{data.owners.map((owner) => <AppCard key={owner.id} padding={11} radius={9} style={styles.ownerCard}>
        <View style={[styles.ownerIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' }} size={18} tintColor={palette.primary} /></View><View style={styles.ownerCopy}><Text style={[styles.ownerName, { color: tokens.foreground }]}>{owner.name || 'Pemilik'}</Text>{!!owner.nik && <Text style={[styles.caption, { color: tokens.textSoft }]}>NIK · {owner.nik}</Text>}{!!owner.address && <Text numberOfLines={2} style={[styles.caption, { color: tokens.textSoft }]}>{owner.address}</Text>}</View><View style={styles.ownerMenu}><AppActionMenuButton title="Aksi pemilik" subtitle={owner.name || 'Pemilik perusahaan'} accessibilityLabel={`Aksi untuk ${owner.name || 'pemilik'}`} floating items={[{ key: 'delete', label: 'Hapus pemilik', description: 'Hapus data ini dari kepemilikan perusahaan.', icon: { ios: 'trash', android: 'delete', web: 'delete' }, danger: true, disabled: data.saving, onPress: () => remove(owner.id, owner.name) }]} /></View>
      </AppCard>)}</View>}
    </>}
    <AppBottomSheet visible={formOpen} onClose={() => { if (!data.saving) setFormOpen(false); }} title="Tambah pemilik" subtitle="Lengkapi informasi pemilik perusahaan." scrollable maxHeight="88%" stickyFooter={<AppFormActions onCancel={() => setFormOpen(false)} onSubmit={() => void save()} cancelDisabled={data.saving} submitDisabled={!formValid} submitting={data.saving} />}>
      <View style={styles.form}><AppTextInput label="Nama lengkap" required value={form.name} onChangeText={(name) => setForm((current) => ({ ...current, name }))} placeholder="Masukkan nama lengkap pemilik" density="compact" /><AppTextInput label="NIK" required value={form.identityNumber} onChangeText={(identityNumber) => setForm((current) => ({ ...current, identityNumber: identityNumber.replace(/\D/g, '').slice(0, 16) }))} placeholder="Masukkan 16 digit NIK" helperText="Wajib 16 digit angka." keyboardType="number-pad" maxLength={16} density="compact" /><AppTextInput label="NPWP" value={form.npwp} onChangeText={(npwp) => setForm((current) => ({ ...current, npwp: npwp.replace(/\D/g, '').slice(0, 16) }))} placeholder="Masukkan 16 digit NPWP" helperText="16 digit angka tanpa titik atau strip." keyboardType="number-pad" maxLength={16} density="compact" /><AppTextInput label="Tempat lahir" value={form.birthPlace} onChangeText={(birthPlace) => setForm((current) => ({ ...current, birthPlace }))} placeholder="Contoh: Jayapura" density="compact" /><AppDatePicker label="Tanggal lahir" required value={form.birthDate} onChange={(birthDate) => setForm((current) => ({ ...current, birthDate }))} placeholder="Pilih tanggal lahir" /><AppTextArea label="Alamat" value={form.address} onChangeText={(address) => setForm((current) => ({ ...current, address }))} placeholder="Masukkan alamat lengkap pemilik" minHeight={72} /></View>
    </AppBottomSheet>
  </CompanyProfilePageFrame>;
}

const styles = StyleSheet.create({ loading: { flex: 1, minHeight: 140, alignItems: 'center', justifyContent: 'center', gap: 8 }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9, lineHeight: 14 }, sticky: { gap: 8, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 9, fontWeight: '800' }, summary: { flexDirection: 'row', alignItems: 'center', gap: 9 }, summaryIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, summaryCopy: { flex: 1, gap: 3 }, summaryTitle: { fontSize: 10, fontWeight: '900' }, list: { gap: 7 }, ownerCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, position: 'relative' }, ownerIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, ownerCopy: { flex: 1, minWidth: 0, gap: 3, marginRight: 22 }, ownerName: { fontSize: 10, fontWeight: '900' }, ownerMenu: { position: 'absolute', top: 0, right: 0, zIndex: 1 }, form: { gap: 10, paddingTop: 10, paddingBottom: 14 } });
