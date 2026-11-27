import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppActionMenuButton, type AppActionMenuItem } from '@/components/ui/buttons/AppActionMenuButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppUploadField, type AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import { useAuth } from '@/contexts/auth-context';
import { API_ORIGIN } from '@/lib/api';
import { useTheme } from '@/theme';
import { CompanyProfilePageFrame } from '../../components/CompanyProfilePageFrame';
import { useCompanyLegalities } from '../hooks/useCompanyLegalities';
import { EMPTY_LEGALITY_FORM, type CompanyLegality, type CompanyLegalityForm } from '../types/company-legality.types';
import { formatLegalityDate } from '../utils/company-legality.utils';
import { COMMON_COMPANY_LEGALITIES, isUniqueCompanyLegality, OTHER_LEGALITY_OPTION } from '../utils/company-legality-options';

export function CompanyLegalityScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useCompanyLegalities(token);
  const [formOpen, setFormOpen] = useState(false);
  const [current, setCurrent] = useState<CompanyLegality | null>(null);
  const [selectedType, setSelectedType] = useState('');
  const [form, setForm] = useState<CompanyLegalityForm>(EMPTY_LEGALITY_FORM);
  const [file, setFile] = useState<AppUploadAsset | null>(null);
  const [detailTarget, setDetailTarget] = useState<CompanyLegality | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CompanyLegality | null>(null);
  const [password, setPassword] = useState('');
  const back = () => router.replace('/dashboard/company/company-profile' as any);
  const counts = useMemo(() => ({
    active: data.rows.filter((row) => row.status === 'aktif').length,
    warning: data.rows.filter((row) => row.status === 'warning').length,
    expired: data.rows.filter((row) => row.status === 'expired').length,
  }), [data.rows]);

  const openCreate = () => { setCurrent(null); setSelectedType(''); setForm(EMPTY_LEGALITY_FORM); setFile(null); setFormOpen(true); };
  const openEdit = (row: CompanyLegality) => {
    setCurrent(row);
    setSelectedType(COMMON_COMPANY_LEGALITIES.includes(row.nama as typeof COMMON_COMPANY_LEGALITIES[number]) ? row.nama : OTHER_LEGALITY_OPTION);
    setForm({ nama: row.nama ?? '', nomor: row.nomor ?? '', tanggal_terbit: row.tanggal_terbit ?? '', tanggal_berakhir: row.tanggal_berakhir ?? '', instansi_penerbit: row.instansi_penerbit ?? '', nama_notaris: row.nama_notaris ?? '', kedudukan_notaris: row.kedudukan_notaris ?? '', klasifikasi: row.klasifikasi ?? '', kualifikasi: row.kualifikasi ?? '', keterangan: row.keterangan ?? '' });
    setFile(null);
    setFormOpen(true);
  };
  const pickFile = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert('Izin foto diperlukan', 'Izinkan akses foto untuk memilih gambar dokumen legalitas.'); return; }
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.9 });
    if (!picked.canceled && picked.assets[0]) {
      const asset = picked.assets[0];
      setFile({ uri: asset.uri, name: asset.fileName || `legalitas-${Date.now()}.jpg`, mimeType: asset.mimeType, kind: 'image', size: asset.fileSize });
    }
  };
  const save = async () => {
    if (!selectedType || !form.nama.trim()) return;
    const success = current ? await data.update(current.id, form, file) : await data.create(form, file);
    if (success) { setCurrent(null); setForm(EMPTY_LEGALITY_FORM); setFile(null); setFormOpen(false); }
  };
  const remove = async () => {
    if (!deleteTarget || !password.trim()) return;
    if (await data.remove(deleteTarget.id, password)) { setDeleteTarget(null); setPassword(''); }
  };
  const fileValue = file ? [file] : [];
  const sourceManaged = Boolean(current?.source_key);
  const detailItems: { label: string; value: string }[] = detailTarget ? [
    { label: 'Nomor dokumen', value: detailTarget.nomor || '' },
    { label: 'Tanggal terbit', value: detailTarget.tanggal_terbit ? formatLegalityDate(detailTarget.tanggal_terbit) : '' },
    { label: 'Tanggal berakhir', value: detailTarget.tanggal_berakhir ? formatLegalityDate(detailTarget.tanggal_berakhir) : '' },
    { label: 'Instansi penerbit', value: detailTarget.instansi_penerbit || '' },
    { label: 'Nama notaris', value: detailTarget.nama_notaris || '' },
    { label: 'Kedudukan notaris', value: detailTarget.kedudukan_notaris || '' },
    { label: 'Klasifikasi', value: detailTarget.klasifikasi || '' },
    { label: 'Kualifikasi', value: detailTarget.kualifikasi || '' },
    { label: 'Keterangan', value: detailTarget.keterangan || '' },
  ].filter((item) => Boolean(item.value)) : [];
  const openLegalityFile = async () => {
    const fileUrl = detailTarget?.file_url?.trim();
    if (!fileUrl) return;
    let url = fileUrl;
    if (/^https?:\/\//i.test(fileUrl)) {
      try {
        const parsed = new URL(fileUrl);
        if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) url = `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
      } catch { /* Keep the original URL if it is not parseable. */ }
    } else {
      url = `${API_ORIGIN}/${fileUrl.replace(/^\/+/, '')}`;
    }
    try { await Linking.openURL(url); }
    catch { Alert.alert('Dokumen tidak dapat dibuka', 'Periksa koneksi dan alamat dokumen, lalu coba lagi.'); }
  };

  return <CompanyProfilePageFrame title="Legalitas" subtitle="Kelola dokumen resmi perusahaan" onBack={back} onRefresh={() => void data.reload(true)} refreshing={data.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}>
    <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Dokumen perusahaan</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Tambah legalitas atau lengkapi berkasnya.</Text></View>
    <AppButton title="Tambah" size="small" onPress={openCreate}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah</Text></View></AppButton>
  </AppStickyActionCard>}>
    {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat data legalitas…</Text></View> : <>
      {!!data.error && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.error, { color: palette.danger }]}>{data.error}</Text></AppCard>}
      <View style={styles.metrics}><SummaryMetricCard label="Total" value={data.rows.length} icon="doc.text" accentColor={palette.primary} /><SummaryMetricCard label="Aktif" value={counts.active} icon="checkmark.circle" accentColor={palette.success} /><SummaryMetricCard label="Segera berakhir" value={counts.warning} icon="exclamationmark.triangle" accentColor={palette.warning} /><SummaryMetricCard label="Kedaluwarsa" value={counts.expired} icon="xmark.circle" accentColor={palette.danger} /></View>
      {!data.rows.length && !data.error ? <AppEmptyState icon={{ ios: 'checkmark.seal', android: 'verified', web: 'verified' }} title="Belum ada dokumen legalitas" description="Tambahkan NIB, NPWP, akta, izin, atau dokumen resmi lainnya." /> : <View style={styles.list}>{data.rows.map((row) => <AppCard key={row.id} padding={11} radius={9} style={styles.legalityCard}>
        <View style={[styles.legalityIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={16} tintColor={palette.primary} /></View>
        <View style={styles.legalityCopy}><View style={styles.nameLine}><Text style={[styles.legalityName, { color: tokens.foreground }]}>{row.nama || 'Dokumen legalitas'}</Text>{row.source_key && <Text style={[styles.sourceBadge, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>Setup awal</Text>}</View><Text style={[styles.caption, { color: tokens.textSoft }]}>{row.nomor || 'Nomor belum diisi'}{row.tanggal_berakhir ? ` · Berlaku sampai ${formatLegalityDate(row.tanggal_berakhir)}` : ''}</Text>{(row.klasifikasi || row.nama_notaris) && <Text style={[styles.caption, { color: tokens.textSoft }]}>{row.klasifikasi ? `${row.klasifikasi}${row.kualifikasi ? ` · ${row.kualifikasi}` : ''}` : `Notaris ${row.nama_notaris}${row.kedudukan_notaris ? `, ${row.kedudukan_notaris}` : ''}`}</Text>}<Text style={[styles.status, { color: row.status === 'expired' ? palette.danger : row.status === 'warning' ? palette.warning : palette.success }]}>{row.status === 'expired' ? 'Kedaluwarsa' : row.status === 'warning' ? 'Segera berakhir' : 'Aktif'}</Text></View>
        <View style={styles.cardMenu}><AppActionMenuButton title="Aksi legalitas" subtitle={row.nama || 'Dokumen legalitas'} accessibilityLabel={`Aksi untuk ${row.nama || 'dokumen legalitas'}`} items={[
          { key: 'detail', label: 'Detail legalitas', icon: { ios: 'doc.text.magnifyingglass', android: 'description', web: 'description' }, onPress: () => setDetailTarget(row) },
          { key: 'edit', label: 'Ubah legalitas', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, disabled: data.saving, onPress: () => openEdit(row) },
          ...(!row.source_key ? [{ key: 'delete', label: 'Hapus legalitas', description: 'Hapus dokumen ini dari daftar perusahaan.', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, danger: true, disabled: data.saving, onPress: () => { setDeleteTarget(row); setPassword(''); } } as AppActionMenuItem] : []),
        ]} /></View>
      </AppCard>)}</View>}
    </>}

    <AppBottomSheet visible={formOpen} onClose={() => { if (!data.saving) setFormOpen(false); }} title={current ? `Edit ${current.nama}` : 'Tambah legalitas'} subtitle={sourceManaged ? 'Perubahan Identitas Perusahaan.' : 'Pilih dokumen & lengkapi datanya.'} scrollable maxHeight="90%" stickyFooter={<AppFormActions onCancel={() => setFormOpen(false)} onSubmit={() => void save()} cancelDisabled={data.saving} submitDisabled={!selectedType || !form.nama.trim()} submitting={data.saving} style={styles.formActions} />}>
      {!!data.error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger, paddingHorizontal: 10, paddingTop: 10 }]}>{data.error}</Text>}
      <View style={styles.form}>
        <AppSearchableSelect label="Jenis legalitas" required value={selectedType} placeholder="Pilih jenis legalitas" searchPlaceholder="Cari jenis dokumen…" options={[...COMMON_COMPANY_LEGALITIES.filter((name) => !isUniqueCompanyLegality(name) || !data.rows.some((row) => row.id !== current?.id && (row.source_key === name.toLocaleLowerCase('id-ID') || row.nama.trim().toLocaleLowerCase('id-ID') === name.toLocaleLowerCase('id-ID')))).map((name) => ({ value: name, label: name })), { value: OTHER_LEGALITY_OPTION, label: 'Lainnya' }]} disabled={sourceManaged} onValueChange={(value) => { setSelectedType(value); if (value !== OTHER_LEGALITY_OPTION) setForm((currentForm) => ({ ...currentForm, nama: value })); else if (!current) setForm((currentForm) => ({ ...currentForm, nama: '' })); }} />
        {selectedType === OTHER_LEGALITY_OPTION && <AppTextInput label="Nama legalitas lainnya" required value={form.nama} onChangeText={(nama) => setForm((value) => ({ ...value, nama }))} placeholder="Ketik nama dokumen legalitas" density="compact" />}
        <AppTextInput label="Nomor dokumen" onChangeText={(nomor) => setForm((value) => ({ ...value, nomor }))} value={form.nomor} placeholder="Masukkan nomor dokumen" density="compact" />
        <AppDatePicker label="Tanggal terbit" value={form.tanggal_terbit} onChange={(tanggal_terbit) => setForm((value) => ({ ...value, tanggal_terbit }))} />
        <AppDatePicker label="Tanggal berakhir (opsional)" value={form.tanggal_berakhir} onChange={(tanggal_berakhir) => setForm((value) => ({ ...value, tanggal_berakhir }))} placeholder="Pilih jika memiliki masa berlaku" />
        {selectedType.startsWith('Akta ') ? <><AppTextInput label="Nama notaris" value={form.nama_notaris} onChangeText={(nama_notaris) => setForm((value) => ({ ...value, nama_notaris }))} placeholder="Nama notaris" density="compact" /><AppTextInput label="Kedudukan notaris" value={form.kedudukan_notaris} onChangeText={(kedudukan_notaris) => setForm((value) => ({ ...value, kedudukan_notaris }))} placeholder="Kota/kabupaten" density="compact" /></> : null}
        {selectedType.startsWith('SBU ') && <><AppTextInput label="Klasifikasi / subklasifikasi" value={form.klasifikasi} onChangeText={(klasifikasi) => setForm((value) => ({ ...value, klasifikasi }))} placeholder="Contoh: gedung, jalan, konsultansi" density="compact" /><AppTextInput label="Kualifikasi" value={form.kualifikasi} onChangeText={(kualifikasi) => setForm((value) => ({ ...value, kualifikasi }))} placeholder="Contoh: kecil, menengah, besar" density="compact" /> </>}
        {!selectedType.startsWith('Akta ') && <AppTextInput label="Instansi penerbit" value={form.instansi_penerbit} onChangeText={(instansi_penerbit) => setForm((value) => ({ ...value, instansi_penerbit }))} placeholder="Nama instansi" density="compact" />}
        <AppTextArea label="Keterangan" value={form.keterangan} onChangeText={(keterangan) => setForm((value) => ({ ...value, keterangan }))} placeholder="Tambahkan catatan bila diperlukan" minHeight={70} />
        <AppUploadField label="File dokumen" helperText="Pilih atau pindai dokumen." value={fileValue} onPick={() => void pickFile()} buttonLabel={file ? 'Ganti file' : 'Pilih file'} allowReplace maxFiles={1} presentation="list" onRemove={() => setFile(null)} />
        {current?.file_url && !file && <Text style={[styles.caption, { color: tokens.textSoft }]}>File saat ini tetap tersimpan jika tidak diganti.</Text>}
      </View>
    </AppBottomSheet>

    <AppBottomSheet visible={Boolean(detailTarget)} onClose={() => setDetailTarget(null)} title={detailTarget?.nama || 'Detail legalitas'} subtitle={detailTarget?.source_key ? 'Data legalitas perusahaan' : 'Informasi dokumen perusahaan'} scrollable maxHeight="82%" stickyFooter={detailTarget?.file_url ? <View style={styles.detailFooter}><AppButton title="Lihat / unduh dokumen" size="small" onPress={() => void openLegalityFile()} /></View> : undefined}>
      <View style={styles.detailContent}>
        <View style={[styles.detailStatus, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.detailStatusText, { color: detailTarget?.status === 'expired' ? palette.danger : detailTarget?.status === 'warning' ? palette.warning : palette.success }]}>{detailTarget?.status === 'expired' ? 'Kedaluwarsa' : detailTarget?.status === 'warning' ? 'Segera berakhir' : 'Aktif'}</Text></View>
        {detailItems.map(({ label, value }) => <View key={label} style={[styles.detailRow, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.detailLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.detailValue, { color: tokens.foreground }]}>{value}</Text></View>)}
        {!detailTarget?.file_url && <Text style={[styles.caption, { color: tokens.textSoft }]}>Belum ada file dokumen.</Text>}
      </View>
    </AppBottomSheet>

    <AppBottomSheet visible={Boolean(deleteTarget)} onClose={() => { if (!data.saving) setDeleteTarget(null); }} title="Hapus dokumen" subtitle={deleteTarget?.nama} scrollable stickyFooter={<AppStickyActionCard style={styles.sheetActions}><AppButton title="Batal" size="small" variant="outline" onPress={() => setDeleteTarget(null)} style={styles.sheetButton} /><AppButton title="Hapus" size="small" variant="outline" loading={data.saving} disabled={!password.trim()} onPress={() => void remove()} style={styles.sheetButton} /></AppStickyActionCard>}><View style={styles.form}><AppTextInput label="Kata sandi akun" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Masukkan kata sandi untuk menghapus" density="compact" /></View></AppBottomSheet>
  </CompanyProfilePageFrame>;
}

const styles = StyleSheet.create({ loading: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 8 }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9, lineHeight: 14 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, list: { gap: 7 }, legalityCard: { position: 'relative', flexDirection: 'row', alignItems: 'flex-start', gap: 7 }, cardMenu: { position: 'absolute', top: 0, right: 0, zIndex: 2 }, legalityIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, legalityCopy: { flex: 1, minWidth: 0, gap: 3, paddingRight: 22 }, nameLine: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5 }, legalityName: { fontSize: 10, fontWeight: '900' }, sourceBadge: { overflow: 'hidden', borderRadius: 10, paddingHorizontal: 5, paddingVertical: 2, fontSize: 7, fontWeight: '800' }, status: { fontSize: 8, fontWeight: '800' }, detailContent: { gap: 5, paddingTop: 10, paddingBottom: 12 }, detailStatus: { alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 9, paddingVertical: 5, marginBottom: 4 }, detailStatusText: { fontSize: 9, fontWeight: '800' }, detailRow: { gap: 3, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 }, detailLabel: { fontSize: 8, fontWeight: '700' }, detailValue: { fontSize: 10, lineHeight: 15, fontWeight: '600' }, detailFooter: { paddingHorizontal: 8 }, sticky: { gap: 8, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 9, fontWeight: '800' }, formActions: { flexDirection: 'row', gap: 7, paddingHorizontal: 8 }, sheetActions: { flexDirection: 'row', gap: 7 }, sheetButton: { flex: 1, minHeight: 38 }, form: { gap: 10, paddingTop: 10, paddingBottom: 14 } });
