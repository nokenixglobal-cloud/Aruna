//===========================================================================================
//apps\mobile\src\features\company\company-profile\dokumen\screens\CompanyDocumentsScreen.tsx
//===========================================================================================
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { File as ExpoFile } from 'expo-file-system';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import type { AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { CompanyProfilePageFrame } from '../../components/CompanyProfilePageFrame';
import { CompanyDocumentCard } from '../components/CompanyDocumentCard';
import { CompanyDocumentForm } from '../components/CompanyDocumentForm';
import { useCompanyDocuments } from '../hooks/useCompanyDocuments';
import { resolveCompanyDocumentUrl } from '../services/company-document.service';
import { COMPANY_DOCUMENT_AREAS, type CompanyDocument, type CompanyDocumentCategory, type CompanyDocumentForm as FormState } from '../types/company-document.types';
import { filterCompanyDocuments, formatCompanyDocumentDate, formatCompanyDocumentSize } from '../utils/company-document.utils';

const PICKER_MIME_TYPES = [
  'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'image/jpeg', 'image/png',
];
const emptyDocumentForm = (): FormState => ({ category: 'administratif', title: '', description: '' });

export function CompanyDocumentsScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useCompanyDocuments(token);
  const [category, setCategory] = useState<CompanyDocumentCategory>('administratif');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [current, setCurrent] = useState<CompanyDocument | null>(null);
  const [form, setForm] = useState<FormState>(() => emptyDocumentForm());
  const [file, setFile] = useState<AppUploadAsset | null>(null);
  const [detailTarget, setDetailTarget] = useState<CompanyDocument | null>(null);
  const categoryInfo = COMPANY_DOCUMENT_AREAS.find((area) => area.id === category) ?? COMPANY_DOCUMENT_AREAS[0];
  const formData: FormState = form && typeof form.title === 'string' ? form : { ...emptyDocumentForm(), category: categoryInfo.id };
  const filtered = useMemo(() => filterCompanyDocuments(data.rows, category, query), [data.rows, category, query]);
  const categoryRows = data.rows.filter((row) => row.category === category);
  const categorySize = categoryRows.reduce((total, row) => total + Number(row.file_size || 0), 0);

  const openCreate = () => { setCurrent(null); setForm({ ...emptyDocumentForm(), category: categoryInfo.id }); setFile(null); setFormOpen(true); };
  const openEdit = (row: CompanyDocument) => { setCurrent(row); setForm({ category: row.category, title: row.title, description: row.description || '' }); setFile(null); setFormOpen(true); };
  const pickFile = async () => {
    try {
      const result = await ExpoFile.pickFileAsync({ mimeTypes: PICKER_MIME_TYPES });
      if (result.canceled) return;
      const picked = result.result;
      setFile({ uri: picked.uri, name: picked.name || `dokumen-${Date.now()}`, mimeType: picked.type || null, size: picked.size, kind: 'document' });
    } catch (cause) {
      Alert.alert('File tidak dapat dipilih', cause instanceof Error ? cause.message : 'Coba pilih file lain.');
    }
  };
  const save = async () => {
    if (!formData.title.trim() || (!current && !file)) return;
    if (await data.save(formData, file, current)) { setFormOpen(false); setCurrent(null); setFile(null); setForm(emptyDocumentForm()); }
  };
  const remove = (row: CompanyDocument) => Alert.alert('Hapus dokumen?', `${row.title} akan dihapus dari arsip perusahaan.`, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: () => { void data.remove(row.id); } },
  ]);
  const openDocument = async (row: CompanyDocument) => {
    try { await Linking.openURL(resolveCompanyDocumentUrl(row.file_url)); }
    catch { Alert.alert('Dokumen tidak dapat dibuka', 'Periksa koneksi, lalu coba lagi.'); }
  };

  const stickyFooter = <AppStickyActionCard style={styles.sticky}>
    <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>{categoryInfo.title}</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>Tambah dokumen {categoryInfo.title.toLocaleLowerCase('id-ID')} perusahaan.</Text></View>
    <AppButton title="Tambah" size="small" onPress={openCreate}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah</Text></View></AppButton>
  </AppStickyActionCard>;

  return <CompanyProfilePageFrame title="Dokumen Perusahaan" subtitle="Arsip administrasi, operasional, dan template" onBack={() => router.replace('/dashboard/company/company-profile' as any)} onRefresh={() => void data.reload(true)} refreshing={data.refreshing} stickyFooter={stickyFooter}>
    {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat arsip dokumen…</Text></View> : <>
      {!!data.error && <AppCard padding={10} radius={8} tone="soft"><Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{data.error}</Text></AppCard>}
      <View style={styles.metrics}>
        <SummaryMetricCard label={`${categoryInfo.title} tersimpan`} value={categoryRows.length} icon="doc.text" accentColor={palette.primary} />
        <SummaryMetricCard label="Total ukuran" value={formatCompanyDocumentSize(categorySize)} icon="doc.text" accentColor={palette.success} />
      </View>
      <AppFilterTabs accessibilityLabel="Kategori arsip perusahaan" options={COMPANY_DOCUMENT_AREAS.map((area) => ({ value: area.id, label: area.title }))} value={category} onValueChange={(next) => { setCategory(next); setQuery(''); }} />
      <View style={styles.sectionHeading}><View style={styles.sectionCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{categoryInfo.title}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{categoryInfo.description}</Text></View></View>
      <AppTextInput value={query} onChangeText={setQuery} placeholder="Cari nama atau file dokumen…" returnKeyType="search" density="compact" leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textSoft} />} />
      {!filtered.length ? <AppEmptyState icon={{ ios: categoryInfo.icon as any, android: categoryInfo.androidIcon as any, web: categoryInfo.androidIcon as any }} title={query ? 'Dokumen tidak ditemukan' : 'Belum ada dokumen'} description={query ? 'Coba kata kunci lain.' : `Tambahkan ${categoryInfo.title.toLocaleLowerCase('id-ID')} untuk mulai membangun arsip perusahaan.`} /> : <View style={styles.list}>{filtered.map((row) => <CompanyDocumentCard key={row.id} document={row} busy={data.saving} onDetail={() => setDetailTarget(row)} onEdit={() => openEdit(row)} onDelete={() => remove(row)} />)}</View>}
    </>}

    <AppBottomSheet visible={formOpen} onClose={() => { if (!data.saving) setFormOpen(false); }} title={current ? 'Ubah dokumen' : `Tambah dokumen ${COMPANY_DOCUMENT_AREAS.find((area) => area.id === formData.category)?.title.toLocaleLowerCase('id-ID') ?? ''}`} subtitle="Arsip perusahaan" scrollable maxHeight="90%" stickyFooter={<AppFormActions onCancel={() => setFormOpen(false)} onSubmit={() => void save()} cancelDisabled={data.saving} submitDisabled={!formData.title.trim() || (!current && !file)} submitting={data.saving} />}>
      {!!data.error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger, paddingHorizontal: 10, paddingTop: 10 }]}>{data.error}</Text>}
      <CompanyDocumentForm form={formData} file={file} currentFileName={current?.original_filename} disabled={data.saving} onChange={setForm} onPickFile={() => void pickFile()} onRemoveFile={() => setFile(null)} />
    </AppBottomSheet>

    <AppBottomSheet visible={Boolean(detailTarget)} onClose={() => setDetailTarget(null)} title={detailTarget?.title || 'Detail dokumen'} subtitle={COMPANY_DOCUMENT_AREAS.find((area) => area.id === detailTarget?.category)?.title} scrollable maxHeight="82%" stickyFooter={detailTarget ? <View style={styles.detailFooter}><AppButton title="Lihat / unduh dokumen" size="small" onPress={() => void openDocument(detailTarget)} /></View> : undefined}>
      {detailTarget && <View style={styles.detailContent}>
        <View style={[styles.detailBadge, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.detailBadgeText, { color: palette.primary }]}>{COMPANY_DOCUMENT_AREAS.find((area) => area.id === detailTarget.category)?.title}</Text></View>
        <DetailRow label="Nama file" value={detailTarget.original_filename} tokens={tokens} />
        <DetailRow label="Ukuran" value={formatCompanyDocumentSize(detailTarget.file_size)} tokens={tokens} />
        <DetailRow label="Terakhir diperbarui" value={formatCompanyDocumentDate(detailTarget.updated_at)} tokens={tokens} />
        {!!detailTarget.description && <DetailRow label="Deskripsi" value={detailTarget.description} tokens={tokens} />}
      </View>}
    </AppBottomSheet>
  </CompanyProfilePageFrame>;
}

function DetailRow({ label, value, tokens }: { label: string; value: string; tokens: ReturnType<typeof useTheme>['tokens'] }) {
  return <View style={[styles.detailRow, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.detailLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.detailValue, { color: tokens.foreground }]}>{value}</Text></View>;
}

const styles = StyleSheet.create({ loading: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 8 }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9, lineHeight: 14 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7, marginTop: 2 }, sectionCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 11, fontWeight: '900' }, list: { gap: 7 }, sticky: { gap: 8, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 9, fontWeight: '800' }, detailFooter: { paddingHorizontal: 8 }, detailContent: { gap: 6, paddingTop: 10, paddingBottom: 14 }, detailBadge: { alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 9, paddingVertical: 5 }, detailBadgeText: { fontSize: 8, fontWeight: '800' }, detailRow: { gap: 3, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 }, detailLabel: { fontSize: 8, fontWeight: '700' }, detailValue: { fontSize: 10, lineHeight: 15, fontWeight: '600' } });
