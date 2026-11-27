//=================================================================================
//apps\mobile\src\features\company\employee\attendance\screens\AttendanceScreen.tsx
//=================================================================================
import { useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppUploadField, type AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useTheme } from '@/theme';
import { AttendanceRecordRow } from '../components/AttendanceRecordRow';
import { useEmployeeAttendance } from '../hooks/useEmployeeAttendance';
import type { AttendanceLocation } from '../types/attendance.types';
import { hasCheckedOut } from '../utils/attendance.utils';
import { EmployeeFeatureLayout } from '../../components/EmployeeFeatureLayout';

type DialogState = { kind: 'confirm-in' | 'confirm-out' | 'notice'; title: string; description: string; tone?: 'success' | 'danger' | 'warning' } | null;

export function AttendanceScreen() {
  const { palette, tokens } = useTheme();
  const attendance = useEmployeeAttendance();
  const [location, setLocation] = useState<AttendanceLocation | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<AppUploadAsset[]>([]);
  const [selfieData, setSelfieData] = useState<string | null>(null);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [dialog, setDialog] = useState<DialogState>(null);
  const checkedOut = hasCheckedOut(attendance.today);
  const canCheckIn = !attendance.loading && !attendance.error && !attendance.today && attendance.leaveStatusReady && !attendance.hasApprovedLeaveToday;
  const canCheckOut = !attendance.loading && !attendance.error && Boolean(attendance.today?.jam_masuk) && !checkedOut;
  const canSubmitCheckIn = canCheckIn && Boolean(location && selfieData) && !attendance.saving;
  const canSubmitCheckOut = canCheckOut && Boolean(location && selfieData) && !attendance.saving;
  const canCaptureEvidence = canCheckIn || canCheckOut;
  const status = useMemo(() => attendance.loading ? 'Memuat…' : attendance.hasApprovedLeaveToday && !attendance.today ? 'Izin / Cuti' : canCheckIn ? 'Belum masuk' : checkedOut ? 'Selesai' : canCheckOut ? 'Sedang bekerja' : 'Belum tersedia', [attendance.loading, attendance.hasApprovedLeaveToday, attendance.today, canCheckIn, checkedOut, canCheckOut]);

  const captureLocation = async () => {
    setLocating(true); setLocationError(null);
    setLocation(null);
    setSelfie([]);
    setSelfieData(null);
    try {
      const existing = await Location.getForegroundPermissionsAsync();
      const permission = existing.granted ? existing : await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) throw new Error('Izin lokasi diperlukan. Aktifkan akses lokasi lalu coba lagi.');

      if (!(await Location.hasServicesEnabledAsync()) && Platform.OS === 'android') {
        try {
          await Location.enableNetworkProviderAsync();
        } catch {
          throw new Error('Layanan Lokasi perangkat belum aktif. Nyalakan Lokasi/GPS dari panel cepat, lalu coba lagi.');
        }
      }

      if (!(await Location.hasServicesEnabledAsync())) {
        throw new Error('Layanan Lokasi perangkat belum aktif. Nyalakan Lokasi/GPS dari panel cepat, lalu coba lagi.');
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        mayShowUserSettingsDialog: true,
      });
      setLocation({ latitude: current.coords.latitude, longitude: current.coords.longitude });
      setSelfie([]);
      setSelfieData(null);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '';
      setLocationError(/location.*unavailable|unavailable.*location/i.test(message)
        ? 'Lokasi belum berhasil didapat. Pastikan Lokasi/GPS aktif, izinkan akses lokasi untuk Aruna, lalu coba lagi di area terbuka.'
        : message || 'Lokasi perangkat tidak dapat dibaca. Pastikan Lokasi/GPS aktif lalu coba lagi.');
    } finally { setLocating(false); }
  };

  const captureSelfie = async () => {
    setCameraBusy(true);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) throw new Error('Izin kamera diperlukan untuk selfie absensi.');
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.52, base64: true });
      const asset = result.assets?.[0];
      if (!result.canceled && asset?.base64) {
        const uri = `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`;
        setSelfieData(uri);
        setSelfie([{ uri, name: asset.fileName || 'selfie-absensi.jpg', mimeType: asset.mimeType || 'image/jpeg', size: asset.fileSize, kind: 'image' }]);
      }
    } catch (cause) {
      setDialog({ kind: 'notice', title: 'Kamera tidak dapat digunakan', description: cause instanceof Error ? cause.message : 'Silakan periksa izin kamera perangkat.', tone: 'warning' });
    } finally { setCameraBusy(false); }
  };

  const submit = async () => {
    if (!dialog) return;
    const action = dialog.kind;
    setDialog(null);
    try {
      if (action === 'confirm-in') {
        if (!location) throw new Error('Ambil lokasi terlebih dahulu.');
        if (!selfieData) throw new Error('Ambil selfie terlebih dahulu.');
        await attendance.checkIn(location, selfieData);
        setLocation(null);
        setSelfie([]); setSelfieData(null);
        setDialog({ kind: 'notice', title: 'Check In berhasil', description: 'Waktu kehadiran hari ini sudah tercatat.', tone: 'success' });
      } else if (action === 'confirm-out') {
        if (!location) throw new Error('Ambil lokasi terlebih dahulu.');
        if (!selfieData) throw new Error('Ambil selfie terlebih dahulu.');
        await attendance.checkOut(location, selfieData);
        setLocation(null);
        setSelfie([]); setSelfieData(null);
        setDialog({ kind: 'notice', title: 'Check Out berhasil', description: 'Waktu pulang hari ini sudah tercatat.', tone: 'success' });
      }
    } catch (cause) {
      setDialog({ kind: 'notice', title: 'Absensi gagal', description: cause instanceof Error ? cause.message : 'Absensi belum berhasil disimpan.', tone: 'danger' });
    }
  };

  return <EmployeeFeatureLayout title="Absensi" subtitle="Kehadiran pribadi" refreshing={attendance.refreshing} onRefresh={() => void attendance.reload(true)} stickyFooter={<AppStickyActionCard style={styles.sticky}>
    <AppButton title="Check In" size="small" disabled={!canSubmitCheckIn} loading={attendance.saving && canCheckIn} onPress={() => setDialog({ kind: 'confirm-in', title: 'Konfirmasi Check In', description: 'Check In akan menyimpan waktu, lokasi, dan selfie.' })} style={styles.actionButton} />
    <AppButton title="Check Out" size="small" variant="secondary" disabled={!canSubmitCheckOut} loading={attendance.saving && canCheckOut} onPress={() => setDialog({ kind: 'confirm-out', title: 'Konfirmasi Check Out', description: 'Check Out akan menyimpan waktu, lokasi, dan selfie.' })} style={styles.actionButton} />
  </AppStickyActionCard>}>
    <View style={styles.content}>
      <View style={styles.metrics}>
        <SummaryMetricCard label="Status hari ini" value={status} icon="clock" accentColor={canCheckOut ? palette.warning : checkedOut ? palette.success : palette.primary} />
        <SummaryMetricCard label="Hari tercatat bulan ini" value={attendance.history.length} icon="calendar.check" accentColor={palette.success} />
      </View>
      {attendance.hasApprovedLeaveToday && !attendance.today && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.small, { color: palette.warning }]}>Check In dinonaktifkan karena pengajuan izin/cuti hari ini sudah disetujui.</Text></AppCard>}
      {!attendance.leaveStatusReady && !!attendance.leaveStatusError && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.small, { color: palette.danger }]}>Status izin/cuti belum dapat diperiksa. Muat ulang sebelum Check In. {attendance.leaveStatusError}</Text></AppCard>}
      {canCaptureEvidence && <AppCard padding={10} radius={8}>
        <View style={styles.evidenceHeader}>
          <View style={styles.evidenceCopy}>
            <Text style={[styles.evidenceTitle, { color: tokens.foreground }]}>1. Ambil Lokasi</Text>
            <Text style={[styles.small, { color: tokens.textSoft }]}>{location ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}` : 'Lokasi belum diambil'}</Text>
          </View>
          <AppButton title={locating ? 'Mengambil…' : location ? 'Ambil ulang' : 'Ambil Lokasi'} size="small" variant="outline" loading={locating} disabled={cameraBusy || attendance.saving} onPress={() => void captureLocation()} />
        </View>
        {!!locationError && <Text style={[styles.small, styles.evidenceError, { color: palette.danger }]}>{locationError}</Text>}
      </AppCard>}
      {canCaptureEvidence && location && <AppCard padding={12} radius={8}><AppUploadField label={`2. Selfie ${canCheckOut ? 'Check Out' : 'Check In'}`} required buttonLabel={cameraBusy ? 'Membuka kamera…' : selfieData ? 'Ambil ulang selfie' : 'Ambil selfie'} acceptLabel="Foto diambil langsung dari kamera" value={selfie} onPick={() => void captureSelfie()} onRemove={() => { setSelfie([]); setSelfieData(null); }} maxFiles={1} disabled={cameraBusy || attendance.saving} presentation="grid" /></AppCard>}
      {!!attendance.error && <AppEmptyState title="Absensi belum dapat dimuat" description={attendance.error} actionLabel="Coba lagi" onAction={() => void attendance.reload()} />}
      <View style={styles.sectionHead}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Riwayat bulan ini</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Riwayat absensi akun Anda.</Text></View>
      {attendance.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Memuat data absensi…</Text></View> : !attendance.error && attendance.history.length ? attendance.history.map((item) => <AttendanceRecordRow key={item.id} record={item} />) : !attendance.error ? <AppEmptyState title="Belum ada catatan absensi" description="Catatan Check In dan Check Out akan muncul di sini." /> : null}
    </View>
    <AppConfirmDialog visible={dialog?.kind === 'confirm-in' || dialog?.kind === 'confirm-out'} title={dialog?.title ?? ''} description={dialog?.description ?? ''} confirmLabel={dialog?.kind === 'confirm-in' ? 'Check In' : 'Check Out'} tone="primary" icon="calendar" busy={attendance.saving} onClose={() => setDialog(null)} onConfirm={() => void submit()} />
    <AppConfirmDialog visible={dialog?.kind === 'notice'} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.tone ?? 'success'} icon={dialog?.tone === 'danger' ? 'warning' : 'checkmark'} showCancelButton={false} confirmLabel="Mengerti" onClose={() => setDialog(null)} onConfirm={() => setDialog(null)} />
  </EmployeeFeatureLayout>;
}

const styles = StyleSheet.create({ content: { gap: 10, paddingBottom: 10 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, sectionHead: { gap: 2, marginTop: 4 }, sectionTitle: { fontSize: 12, fontWeight: '800' }, sectionCaption: { fontSize: 9, lineHeight: 14 }, loading: { alignItems: 'center', gap: 8, paddingVertical: 18 }, sticky: { flexDirection: 'row', alignItems: 'stretch', gap: 8, padding: 7 }, actionButton: { flex: 1, minHeight: 38 }, evidenceHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 }, evidenceCopy: { flex: 1, gap: 3 }, evidenceTitle: { fontSize: 11, fontWeight: '700' }, evidenceError: { marginTop: 8 }, small: { fontSize: 9 }, coordinates: { marginTop: 3, fontSize: 10, fontWeight: '700' } });
