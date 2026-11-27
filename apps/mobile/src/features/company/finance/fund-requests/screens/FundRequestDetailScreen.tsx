import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { FundRequestModuleLayout, FundRequestStatusBadge, FundRequestTimeline } from '../components';
import { fetchFundRequest } from '../services/fund-request.service';
import type { FundRequest } from '../types/fund-request.types';
import { formatFundRequestCurrency, formatFundRequestDate } from '../utils/fund-request.utils';

export function FundRequestDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [request, setRequest] = useState<FundRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<{ title: string; description: string; tone?: 'danger' | 'warning'; icon?: 'info' | 'warning' } | null>(null);
  useEffect(() => {
    let active = true;
    if (!token || !id) { setLoading(false); return () => { active = false; }; }
    setLoading(true);
    void fetchFundRequest(token, id).then((row) => { if (active) setRequest(row); }).catch((cause) => { if (active) { setRequest(null); setDialog({ title: 'Gagal memuat detail', description: cause instanceof Error ? cause.message : 'Permintaan dana tidak ditemukan.', tone: 'danger', icon: 'info' }); } }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, id]);
  const budget = Number(request?.budget_amount ?? 0);
  const realization = Number(request?.realization_total ?? 0);
  const remaining = Math.max(0, budget - realization);
  const attachment = request?.attachment_url || request?.attachment;
  const openAttachment = async () => {
    if (!attachment) return;
    const url = /^https?:\/\//i.test(attachment) ? attachment : undefined;
    if (!url) { setDialog({ title: 'Lampiran tersimpan', description: attachment, tone: 'warning', icon: 'info' }); return; }
    try { await Linking.openURL(url); } catch { setDialog({ title: 'Lampiran tidak dapat dibuka', description: 'Tautan dokumen tidak dapat dibuka pada perangkat ini.', tone: 'warning', icon: 'warning' }); }
  };

  return <FundRequestModuleLayout title="Detail Permintaan Dana" subtitle={request?.expense_type_name || 'Informasi lengkap pengajuan dana.'}>
    {loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat detail permintaan…</Text></View> : request ? <>
      <View style={styles.metrics}><SummaryMetricCard label="Nominal Pengajuan" value={request.amount} icon="creditcard" accentColor={palette.primary} currency compactCurrency /><SummaryMetricCard label="Pagu Anggaran" value={budget} icon="wallet" accentColor={palette.info} currency compactCurrency /><SummaryMetricCard label="Realisasi" value={realization} icon="trending.up" accentColor={palette.success} currency compactCurrency /><SummaryMetricCard label="Sisa Pagu" value={remaining} icon="wallet" accentColor={remaining > 0 ? palette.success : palette.danger} currency compactCurrency /></View>
      <AppCard padding={10} radius={8} style={styles.statusCard}><View style={[styles.statusIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'arrow.trianglehead.2.clockwise.rotate.90', android: 'sync', web: 'sync' }} size={17} tintColor={palette.primary} /></View><View style={styles.statusCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>STATUS PERMINTAAN DANA</Text><FundRequestStatusBadge status={request.status} /></View></AppCard>
      <AppCard padding={10} radius={8} style={styles.section}><SectionHeading title="Detail Permintaan" subtitle="Informasi pengajuan dan pembayaran." icon="doc.text" /><View style={styles.details}>
        <Detail label="Anggaran" value={request.budget_name} /><Detail label="Kategori Anggaran" value={request.expense_category_name} /><Detail label="Jenis Anggaran" value={request.expense_type_name} /><Detail label="Nama Pengaju" value={request.requester_name} /><Detail label="Nama Penerima" value={request.receiver_name} /><Detail label="No. HP Penerima" value={request.receiver_phone} /><Detail label="Tanggal Kebutuhan" value={formatFundRequestDate(request.needed_date)} /><Detail label="Metode Pembayaran" value={request.payment_method === 'transfer' ? 'Transfer' : request.payment_method === 'cash' ? 'Tunai' : request.payment_method} /><Detail label="No. Invoice" value={request.invoice_number} />
        {request.payment_method === 'transfer' ? <><Detail label="Nama Bank" value={request.bank_name} /><Detail label="No. Rekening" value={request.bank_account} /><Detail label="Atas Nama" value={request.bank_account_name} /></> : null}
        <Detail label="Tanggal Pengajuan" value={formatFundRequestDate(request.created_at, true)} /><Detail label="Keterangan" value={request.description || 'Tidak ada keterangan.'} />
      </View>
      {request.status === 'rejected' && request.rejection_reason ? <View style={[styles.rejection, { backgroundColor: tokens.dangerSoft }]}><Text style={[styles.rejectionTitle, { color: palette.danger }]}>Alasan penolakan</Text><Text style={[styles.detailValue, { color: tokens.foreground }]}>{request.rejection_reason}</Text></View> : null}
      {attachment ? <View style={[styles.attachment, { borderTopColor: tokens.borderSoft }]}><Text style={[styles.detailLabel, { color: tokens.textSoft }]}>Dokumen Lampiran</Text><AppButton title="Lihat Lampiran" variant="outline" size="small" onPress={() => void openAttachment()} style={styles.attachmentButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'paperclip', android: 'attach_file', web: 'attach_file' }} size={13} tintColor={palette.primary} /><Text style={[styles.buttonText, { color: palette.primary }]}>Lihat Lampiran</Text></View></AppButton></View> : null}
      </AppCard>
      <AppCard padding={10} radius={8}><FundRequestTimeline request={request} /></AppCard>
    </> : <AppCard padding={12} radius={8}><Text style={[styles.notFound, { color: tokens.foreground }]}>Permintaan dana tidak ditemukan.</Text><AppButton title="Kembali ke daftar" size="small" variant="outline" onPress={() => router.replace('/dashboard/company/keuangan/permintaan-dana' as any)} /></AppCard>}
    <AppConfirmDialog visible={Boolean(dialog)} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.tone ?? 'warning'} icon={dialog?.icon ?? 'info'} confirmLabel="OK" showCancelButton={false} onClose={() => setDialog(null)} onConfirm={() => setDialog(null)} />
  </FundRequestModuleLayout>;
}

function SectionHeading({ title, subtitle, icon }: { title: string; subtitle: string; icon: 'doc.text' }) { const { palette, tokens } = useTheme(); return <View style={[styles.heading, { borderBottomColor: tokens.borderSoft }]}><View style={[styles.headingIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: icon, android: 'description', web: 'description' }} size={15} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{subtitle}</Text></View></View>; }
function Detail({ label, value }: { label: string; value?: string | number | null }) { const { tokens } = useTheme(); return <View style={[styles.detail, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.detailLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.detailValue, { color: tokens.foreground }]}>{value || '-'}</Text></View>; }

const styles = StyleSheet.create({ metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, loading: { minHeight: 110, alignItems: 'center', justifyContent: 'center', gap: 7 }, caption: { fontSize: 8, lineHeight: 12 }, statusCard: { flexDirection: 'row', alignItems: 'center', gap: 8 }, statusIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, statusCopy: { flex: 1, minWidth: 0, gap: 5 }, section: { gap: 8 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 7, borderBottomWidth: StyleSheet.hairlineWidth }, headingIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { gap: 2 }, sectionTitle: { fontSize: 10, fontWeight: '900' }, details: { gap: 0 }, detail: { gap: 3, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 7 }, detailLabel: { fontSize: 8, fontWeight: '700' }, detailValue: { fontSize: 9, fontWeight: '700', lineHeight: 14 }, rejection: { gap: 4, borderRadius: 8, padding: 8 }, rejectionTitle: { fontSize: 9, fontWeight: '900' }, attachment: { gap: 7, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 }, attachmentButton: { alignSelf: 'flex-start', minHeight: 31 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 9, fontWeight: '800' }, notFound: { fontSize: 11, fontWeight: '800', marginBottom: 8 } });
