//=====================================================================================
//apps\mobile\src\features\company\employee\requests\screens\EmployeeRequestsScreen.tsx
//=====================================================================================
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useTheme } from '@/theme';
import { EmployeeRequestRow } from '../components/EmployeeRequestRow';
import { useEmployeeRequests } from '../hooks/useEmployeeRequests';
import type { EmployeeRequestStatus, EmployeeRequestType } from '../types/employee-request.types';
import { REQUEST_STATUS_OPTIONS, REQUEST_TYPE_OPTIONS, clockInputToMinutes, filterEmployeeRequests, formatClockInput, isValidClockInput, normalizeRequestStatus } from '../utils/employee-request.utils';
import { EmployeeFeatureLayout } from '../../components/EmployeeFeatureLayout';

type DialogState = { kind: 'confirm' | 'notice'; title: string; description: string; tone?: 'success' | 'danger' | 'warning' } | null;
const today = () => new Date().toISOString().slice(0, 10);

export function EmployeeRequestsScreen() {
  const { palette, tokens } = useTheme();
  const requests = useEmployeeRequests();
  const [filter, setFilter] = useState<'ALL' | EmployeeRequestStatus>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [type, setType] = useState<EmployeeRequestType>('CUTI');
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [dialog, setDialog] = useState<DialogState>(null);
  const visibleItems = useMemo(() => filterEmployeeRequests(requests.items, filter), [filter, requests.items]);
  const counts = useMemo(() => ({
    pending: requests.items.filter((item) => normalizeRequestStatus(item.approval_status) === 'PENDING').length,
    approved: requests.items.filter((item) => normalizeRequestStatus(item.approval_status) === 'APPROVED').length,
    rejected: requests.items.filter((item) => normalizeRequestStatus(item.approval_status) === 'REJECTED').length,
  }), [requests.items]);
  const isValid = Boolean(date && reason.trim()) && (type !== 'OVERTIME' || (isValidClockInput(startTime) && isValidClockInput(endTime) && clockInputToMinutes(endTime) > clockInputToMinutes(startTime)));

  const resetForm = () => { setFormOpen(false); setType('CUTI'); setDate(''); setReason(''); setStartTime(''); setEndTime(''); };
  const confirmCreate = async () => {
    const requestType = type;
    setDialog(null);
    try {
      await requests.create({
        request_type: requestType,
        request_date: date,
        reason: reason.trim(),
        ...(requestType === 'OVERTIME' ? { overtime_start: `${date}T${startTime}:00`, overtime_end: `${date}T${endTime}:00` } : {}),
      });
      resetForm();
      setDialog({ kind: 'notice', title: 'Pengajuan terkirim', description: 'Pengajuan sudah tersimpan dan dikirim untuk persetujuan.', tone: 'success' });
    } catch (cause) {
      setDialog({ kind: 'notice', title: 'Pengajuan gagal', description: cause instanceof Error ? cause.message : 'Pengajuan belum berhasil disimpan.', tone: 'danger' });
    }
  };

  return <EmployeeFeatureLayout title="Pengajuan" subtitle="Cuti, izin, dan lembur" refreshing={requests.refreshing} onRefresh={() => void requests.reload(true)} stickyFooter={<AppStickyActionCard style={styles.sticky}><AppButton title="Buat pengajuan" size="small" onPress={() => setFormOpen(true)} style={styles.fullButton} /></AppStickyActionCard>}>
    <View style={styles.content}>
      <View style={styles.metrics}>
        <SummaryMetricCard label="Total" value={requests.items.length} icon="doc.text" accentColor={palette.primary} />
        <SummaryMetricCard label="Menunggu" value={counts.pending} icon="clock" accentColor={palette.warning} />
        <SummaryMetricCard label="Disetujui" value={counts.approved} icon="checkmark.circle" accentColor={palette.success} />
        <SummaryMetricCard label="Ditolak" value={counts.rejected} icon="xmark.circle" accentColor={palette.danger} />
      </View>
      <AppFilterTabs options={REQUEST_STATUS_OPTIONS} value={filter} onValueChange={setFilter} accessibilityLabel="Filter status pengajuan" />
      {!!requests.error && <AppEmptyState title="Pengajuan belum dapat dimuat" description={requests.error} actionLabel="Coba lagi" onAction={() => void requests.reload()} />}
      {requests.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat pengajuan…</Text></View> : !requests.error && visibleItems.length ? visibleItems.map((item) => <EmployeeRequestRow key={item.id} item={item} />) : !requests.error ? <AppEmptyState title={requests.items.length ? 'Tidak ada pengajuan pada status ini' : 'Belum ada pengajuan'} description={requests.items.length ? 'Pilih status lain untuk melihat pengajuan.' : 'Buat pengajuan cuti, izin, atau lembur untuk dikirim ke atasan.'} /> : null}
    </View>
    <AppBottomSheet visible={formOpen} onClose={() => { if (!requests.saving) resetForm(); }} title="Buat Pengajuan" subtitle="Lengkapi detail untuk dikirim ke atasan." scrollable maxHeight="88%" stickyFooter={<AppFormActions onCancel={resetForm} onSubmit={() => setDialog({ kind: 'confirm', title: 'Kirim pengajuan?', description: `${REQUEST_TYPE_OPTIONS.find((item) => item.value === type)?.label} · ${date || 'Tanggal belum dipilih'}` })} submitLabel="Lanjutkan" submitting={requests.saving} submitDisabled={!isValid} />}>
      <View style={styles.form}>
        <AppSearchableSelect label="Jenis pengajuan" required value={type} options={REQUEST_TYPE_OPTIONS.map((item) => ({ value: item.value, label: item.label, description: item.description }))} onValueChange={(value) => setType(value as EmployeeRequestType)} placeholder="Pilih jenis pengajuan" />
        <AppDatePicker label={type === 'CUTI' ? 'Tanggal cuti' : 'Tanggal pengajuan'} required value={date} onChange={setDate} minDate={today()} />
        {type === 'OVERTIME' && <View style={styles.timeRow}><AppTextInput label="Mulai" required helperText="Format 24 jam (00:00–23:59)" value={startTime} onChangeText={(value) => setStartTime(formatClockInput(value))} placeholder="HH:MM" keyboardType="number-pad" maxLength={5} containerStyle={styles.timeField} /><AppTextInput label="Selesai" required helperText="Format 24 jam (00:00–23:59)" value={endTime} onChangeText={(value) => setEndTime(formatClockInput(value))} placeholder="HH:MM" keyboardType="number-pad" maxLength={5} containerStyle={styles.timeField} /></View>}
        <AppTextArea label="Alasan" required value={reason} onChangeText={setReason} placeholder="Jelaskan keperluan pengajuan" minHeight={74} />
      </View>
    </AppBottomSheet>
    <AppConfirmDialog visible={dialog?.kind === 'confirm'} title={dialog?.title ?? ''} description={dialog?.description ?? ''} confirmLabel="Kirim" tone="primary" icon="publish" busy={requests.saving} onClose={() => setDialog(null)} onConfirm={() => void confirmCreate()} />
    <AppConfirmDialog visible={dialog?.kind === 'notice'} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.tone ?? 'success'} icon={dialog?.tone === 'danger' ? 'warning' : 'checkmark'} showCancelButton={false} confirmLabel="Mengerti" onClose={() => setDialog(null)} onConfirm={() => setDialog(null)} />
  </EmployeeFeatureLayout>;
}

const styles = StyleSheet.create({ content: { gap: 10, paddingBottom: 10 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, loading: { alignItems: 'center', gap: 8, paddingVertical: 18 }, caption: { fontSize: 9 }, sticky: { width: '100%' }, fullButton: { width: '100%' }, form: { gap: 12 }, timeRow: { flexDirection: 'row', gap: 10 }, timeField: { flex: 1 } });
