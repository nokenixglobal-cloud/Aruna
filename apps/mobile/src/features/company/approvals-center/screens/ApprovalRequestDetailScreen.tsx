import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { ApprovalAttachments, ApprovalDetailSections, ApprovalMetaCard, ApprovalModuleLayout, ApprovalStatusBadge, ApprovalWorkflowTimeline } from '../components';
import { useApprovalRequestDetail } from '../hooks';
import { processCompanyApprovalInboxItem } from '../services/approval-inbox.service';
import { processApprovalWorkflowRequest } from '../services/approval-engine.service';
import type { ApprovalDetailSource } from '../types/approval.types';
import { approvalDomainSections, approvalRequestTitle, formatApprovalDate } from '../utils/approval.utils';

type Decision = 'APPROVE' | 'REJECT';
type Feedback = { title: string; description: string; tone: 'success' | 'danger' | 'warning' };

export function ApprovalRequestDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[]; source?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const rawSource = Array.isArray(params.source) ? params.source[0] : params.source;
  const source: ApprovalDetailSource = rawSource === 'inbox' ? 'inbox' : 'engine';
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useApprovalRequestDetail({ token, requestId: rawId, source });
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const [confirmAction, setConfirmAction] = useState<Decision | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [saving, setSaving] = useState(false);
  const request = workspace.request;
  const pending = request?.status === 'PENDING';
  const sections = request ? approvalDomainSections(request.entity_type, workspace.domainData, request.status) : [];
  const metadata = request?.metadata;
  const extraFields = metadata ? Object.entries(metadata).filter(([key, value]) => !['entity_name', 'nama', 'requested_by_name', 'approved_by_name', 'approved_at'].includes(key) && value !== null && value !== undefined && value !== '').map(([label, value]) => ({ label: label.replace(/[_-]+/g, ' '), value })) : [];
  const details = sections.length ? sections : extraFields.length ? [{ title: 'Informasi Pengajuan', fields: extraFields }] : [];
  const title = request ? approvalRequestTitle(request) : 'Detail Persetujuan';

  const openDecision = (action: Decision) => {
    if (action === 'REJECT' && !note.trim()) {
      setNoteError('Catatan wajib diisi untuk menolak pengajuan.');
      setFeedback({ title: 'Catatan diperlukan', description: 'Tambahkan alasan penolakan pada kolom catatan sebelum melanjutkan.', tone: 'warning' });
      return;
    }
    setNoteError('');
    setConfirmAction(action);
  };

  const submitDecision = async () => {
    if (!request || !token || !confirmAction || saving) return;
    const action = confirmAction;
    setSaving(true);
    try {
      if (source === 'inbox') await processCompanyApprovalInboxItem(token, request.id, action, note);
      else await processApprovalWorkflowRequest(token, request.id, action, note);
      setConfirmAction(null);
      setFeedback({ title: action === 'APPROVE' ? 'Pengajuan disetujui' : 'Pengajuan ditolak', description: 'Keputusan berhasil disimpan dan status pengajuan telah diperbarui.', tone: 'success' });
      await workspace.reload();
    } catch (cause) {
      setConfirmAction(null);
      setFeedback({ title: 'Keputusan gagal disimpan', description: cause instanceof Error ? cause.message : 'Approval tidak dapat diproses saat ini.', tone: 'danger' });
    } finally { setSaving(false); }
  };

  const stickyActions = pending ? <AppStickyActionCard style={styles.stickyCard}>
    <View style={styles.stickyInner}>
      <View style={styles.stickyHeading}><SymbolView name={{ ios: 'checkmark.seal', android: 'fact_check', web: 'fact_check' }} size={15} tintColor={palette.primary} /><View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Keputusan Approval</Text><Text style={[styles.stickySubtitle, { color: tokens.textSoft }]}>Periksa detail sebelum menyetujui atau menolak.</Text></View></View>
      <View style={styles.stickyButtons}><AppButton title="Tolak" variant="outline" size="small" disabled={saving} onPress={() => openDecision('REJECT')} style={[styles.decisionButton, { borderColor: `${palette.danger}65` }]} textStyle={[styles.decisionLabel, { color: palette.danger }]} /><AppButton title="Setujui" size="small" disabled={saving} onPress={() => openDecision('APPROVE')} style={styles.decisionButton} textStyle={styles.decisionLabel} /></View>
    </View>
  </AppStickyActionCard> : undefined;

  return <ApprovalModuleLayout title={request ? 'Detail Persetujuan' : 'Detail Persetujuan'} subtitle={source === 'inbox' ? 'Inbox Approval · Company' : 'Workflow Approval · Company'} backHref={source === 'inbox' ? '/dashboard/company/approvals-center' : '/dashboard/company/approvals-center/workflow'} backLabel={source === 'inbox' ? 'Kembali ke ringkasan approval' : 'Kembali ke workflow approval'} stickyFooter={stickyActions}>
    {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat detail pengajuan…</Text></View>
      : workspace.error || !request ? <AppEmptyState title="Detail persetujuan tidak tersedia" description={workspace.error || 'Data pengajuan tidak ditemukan.'} actionLabel="Coba lagi" onAction={() => void workspace.reload()} />
        : <>
          <AppCard padding={12} radius={8} style={styles.hero}>
            <View style={[styles.heroIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text.magnifyingglass', android: 'find_in_page', web: 'find_in_page' }} size={18} tintColor={palette.primary} /></View>
            <View style={styles.heroCopy}><Text style={[styles.eyebrow, { color: palette.primary }]}>{request.entity_type.replace(/[_-]+/g, ' ').toUpperCase()}</Text><Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Diajukan {formatApprovalDate(request.created_at, true)}</Text></View>
            <ApprovalStatusBadge status={request.status} />
          </AppCard>
          <ApprovalMetaCard request={request} />
          {workspace.domainError ? <AppCard padding={10} radius={7}><Text style={[styles.caption, { color: tokens.textSoft }]}>Data utama berhasil dimuat, tetapi detail modul belum tersedia: {workspace.domainError}</Text></AppCard> : null}
          <ApprovalDetailSections sections={details} />
          {request.entity_type.toLowerCase().replace(/-/g, '_').includes('manpower') && workspace.domainData ? <ApprovalAttachments token={token} manpowerId={request.entity_id} documents={Array.isArray(workspace.domainData.documents) ? workspace.domainData.documents : []} /> : null}
          {source === 'engine' ? <ApprovalWorkflowTimeline request={request} /> : null}
          {pending ? <AppCard padding={12} radius={8} style={styles.noteCard}>
            <View style={styles.noteHeading}><SymbolView name={{ ios: 'pencil.line', android: 'edit_note', web: 'edit_note' }} size={15} tintColor={palette.primary} /><View><Text style={[styles.noteTitle, { color: tokens.foreground }]}>Catatan Approver</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Opsional untuk persetujuan, wajib saat menolak.</Text></View></View>
            <AppTextArea label="Catatan" labelStyle={styles.fieldLabel} value={note} onChangeText={(value) => { setNote(value); if (value.trim()) setNoteError(''); }} placeholder="Tulis catatan keputusan…" minHeight={76} error={noteError} />
          </AppCard> : null}
        </>}
    <AppConfirmDialog visible={Boolean(confirmAction)} title={confirmAction === 'APPROVE' ? 'Setujui pengajuan ini?' : 'Tolak pengajuan ini?'} description={confirmAction === 'REJECT' ? `Pengajuan akan ditolak dengan alasan: “${note.trim()}”.` : `Anda akan menyetujui “${title}”.${note.trim() ? ` Catatan: ${note.trim()}` : ''}`} confirmLabel={confirmAction === 'APPROVE' ? 'Setujui' : 'Tolak'} tone={confirmAction === 'REJECT' ? 'danger' : 'success'} icon={confirmAction === 'REJECT' ? 'warning' : 'checkmark'} busy={saving} onClose={() => setConfirmAction(null)} onConfirm={() => void submitDecision()} />
    <AppConfirmDialog visible={Boolean(feedback)} title={feedback?.title ?? ''} description={feedback?.description ?? ''} confirmLabel="OK" showCancelButton={false} tone={feedback?.tone ?? 'success'} icon={feedback?.tone === 'danger' ? 'warning' : feedback?.tone === 'warning' ? 'info' : 'checkmark'} onClose={() => setFeedback(null)} onConfirm={() => setFeedback(null)} />
  </ApprovalModuleLayout>;
}

const styles = StyleSheet.create({
  loading: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 8 }, caption: { fontSize: 8, lineHeight: 13 }, hero: { flexDirection: 'row', alignItems: 'center', gap: 8 }, heroIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, heroCopy: { flex: 1, minWidth: 0, gap: 3 }, eyebrow: { fontSize: 7, fontWeight: '900', letterSpacing: 0.7 }, title: { fontSize: 11, lineHeight: 15, fontWeight: '900' }, stickyCard: { paddingHorizontal: 8, paddingVertical: 6 }, stickyInner: { flex: 1, gap: 7 }, stickyHeading: { flexDirection: 'row', alignItems: 'center', gap: 6 }, stickyCopy: { flex: 1, gap: 1 }, stickyTitle: { fontSize: 9, fontWeight: '900' }, stickySubtitle: { fontSize: 7 }, stickyButtons: { flexDirection: 'row', gap: 7 }, decisionButton: { flex: 1, minHeight: 34 }, decisionLabel: { fontSize: 9, lineHeight: 12, fontWeight: '900' }, noteCard: { gap: 8 }, noteHeading: { flexDirection: 'row', alignItems: 'center', gap: 7 }, noteTitle: { fontSize: 9, fontWeight: '900' }, fieldLabel: { fontSize: 8 },
});
