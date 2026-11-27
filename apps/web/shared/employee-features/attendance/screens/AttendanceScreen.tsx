"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Camera, Clock3, MapPin, RefreshCw } from 'lucide-react';
import PageHeader from '@/components/ui/common/PageHeader';
import ActionButton from '@/components/ui/buttons/ActionButton';
import GlassCard from '@/components/ui/cards/GlassCard';
import StatCard from '@/components/ui/cards/StatCard';
import BaseModal from '@/components/modals/BaseModal';
import { AttendanceRecordRow } from '../components/AttendanceRecordRow';
import { useEmployeeAttendance } from '../hooks/useEmployeeAttendance';
import type { AttendanceLocation } from '../types/attendance';
import { hasCheckedOut } from '../utils/attendance.utils';

export default function AttendanceScreen() {
  const attendance = useEmployeeAttendance();
  const [location, setLocation] = useState<AttendanceLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState('Lokasi belum diambil');
  const [locating, setLocating] = useState(false);
  const [foto, setFoto] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [confirmAction, setConfirmAction] = useState<'check-in' | 'check-out' | null>(null);
  const [notice, setNotice] = useState<{ title: string; description: string; success: boolean } | null>(null);
  const checkedOut = hasCheckedOut(attendance.today);
  const canCheckIn = !attendance.loading && !attendance.error && !attendance.today && attendance.leaveStatusReady && !attendance.hasApprovedLeaveToday;
  const canCheckOut = !attendance.loading && !attendance.error && Boolean(attendance.today?.jam_masuk) && !checkedOut;
  const canSubmitCheckIn = canCheckIn && Boolean(location && foto) && !attendance.saving;
  const canSubmitCheckOut = canCheckOut && Boolean(location && foto) && !attendance.saving;
  const canCaptureEvidence = canCheckIn || canCheckOut;
  const status = useMemo(() => attendance.loading ? 'Memuat…' : attendance.hasApprovedLeaveToday && !attendance.today ? 'Izin / Cuti' : canCheckIn ? 'Belum masuk' : checkedOut ? 'Selesai' : canCheckOut ? 'Sedang bekerja' : 'Belum tersedia', [attendance.loading, attendance.hasApprovedLeaveToday, attendance.today, canCheckIn, checkedOut, canCheckOut]);

  const getLocation = () => {
    if (!navigator.geolocation) { setLocationStatus('Browser tidak mendukung GPS'); return; }
    setLocating(true); setLocationStatus('Mengambil lokasi…');
    setLocation(null);
    setFoto(null);
    navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          setLocation({ latitude: coords.latitude, longitude: coords.longitude });
          setFoto(null);
          setLocationStatus('Lokasi berhasil diambil');
          setLocating(false);
        },
      (error) => { setLocationStatus(error.message || 'Izin lokasi ditolak'); setLocating(false); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  const closeCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) { videoRef.current.srcObject = stream; void videoRef.current.play(); }
      }, 100);
    } catch { setNotice({ title: 'Kamera tidak dapat digunakan', description: 'Periksa izin kamera browser lalu coba kembali.', success: false }); }
  };

  const captureSelfie = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, 1));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setFoto(canvas.toDataURL('image/jpeg', 0.62));
    closeCamera();
  };

  useEffect(() => () => { streamRef.current?.getTracks().forEach((track) => track.stop()); }, []);

  const submit = async () => {
    const action = confirmAction;
    setConfirmAction(null);
    try {
      if (action === 'check-in') {
        if (!location) throw new Error('Ambil lokasi terlebih dahulu.');
        if (!foto) throw new Error('Ambil selfie terlebih dahulu.');
        await attendance.checkIn(location, foto);
        setLocation(null); setLocationStatus('Lokasi belum diambil');
        setFoto(null);
      } else if (action === 'check-out') {
        if (!location) throw new Error('Ambil lokasi terlebih dahulu.');
        if (!foto) throw new Error('Ambil selfie terlebih dahulu.');
        await attendance.checkOut(location, foto);
        setLocation(null); setLocationStatus('Lokasi belum diambil');
        setFoto(null);
      }
      setNotice({ title: 'Absensi berhasil', description: action === 'check-in' ? 'Waktu Check In sudah tercatat.' : 'Waktu Check Out sudah tercatat.', success: true });
    } catch (cause) {
      setNotice({ title: 'Absensi gagal', description: cause instanceof Error ? cause.message : 'Absensi belum berhasil disimpan.', success: false });
    }
  };

  return <div className="space-y-5 px-2 pb-24 text-[var(--fg)]">
    <PageHeader title="Absensi" subtitle="Catat kehadiran dan lihat riwayat absensi Anda." className="mt-5" actions={<ActionButton variant="secondary" icon={RefreshCw} onClick={() => void attendance.reload()} disabled={attendance.loading}>Muat ulang</ActionButton>} />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <StatCard title="Status hari ini" value={status} icon={Clock3} variant={checkedOut ? 'success' : canCheckOut ? 'warning' : 'info'} />
      <StatCard title="Hari tercatat bulan ini" value={attendance.history.length} icon={CalendarDays} variant="success" />
    </div>
    <GlassCard className="space-y-4 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><MapPin size={18} /></div>
          <div className="min-w-0 flex-1"><h2 className="text-sm font-bold">1. Ambil Lokasi</h2><p className="mt-1 text-xs text-[var(--text-soft)]">{locationStatus}{location ? ` · ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}` : ''}</p></div>
      <ActionButton variant="outline" size="sm" icon={MapPin} loading={locating} disabled={!canCaptureEvidence || attendance.saving} onClick={getLocation}>{location ? 'Ambil ulang lokasi' : 'Ambil lokasi'}</ActionButton>
      </div>
      {attendance.hasApprovedLeaveToday && !attendance.today && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-700">Check In dinonaktifkan karena pengajuan izin/cuti hari ini sudah disetujui.</p>}
      {!attendance.leaveStatusReady && !!attendance.leaveStatusError && <p className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]">Status izin/cuti belum dapat diperiksa. Muat ulang sebelum Check In. {attendance.leaveStatusError}</p>}
        {canCaptureEvidence && location && <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3"><div className="min-w-0 flex-1"><p className="text-xs font-semibold">2. Selfie {canCheckOut ? 'Check Out' : 'Check In'}</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">{foto ? 'Foto siap dikirim' : 'Ambil foto langsung dari kamera.'}</p></div><ActionButton variant={foto ? 'secondary' : 'outline'} icon={Camera} disabled={attendance.saving} onClick={() => void openCamera()}>{foto ? 'Ambil ulang' : 'Ambil selfie'}</ActionButton>{foto && <img src={foto} alt="Selfie absensi" className="h-14 w-14 rounded-xl object-cover" />}</div>}
      {attendance.error && <p role="alert" className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]">{attendance.error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <ActionButton variant="primary" disabled={!canSubmitCheckIn} loading={attendance.saving && canCheckIn} onClick={() => setConfirmAction('check-in')}>Check In</ActionButton>
        <ActionButton variant="secondary" disabled={!canSubmitCheckOut} loading={attendance.saving && canCheckOut} onClick={() => setConfirmAction('check-out')}>Check Out</ActionButton>
      </div>
    </GlassCard>
    <section className="space-y-3">
      <div><h2 className="text-sm font-bold">Riwayat bulan ini</h2><p className="mt-1 text-[10px] text-[var(--text-soft)]">Hanya catatan absensi akun Anda.</p></div>
      {attendance.loading ? <GlassCard className="p-5 text-center text-xs text-[var(--text-soft)]">Memuat data absensi…</GlassCard> : attendance.error ? <GlassCard className="p-5 text-center text-xs text-[var(--text-soft)]">Riwayat belum dapat dimuat.</GlassCard> : attendance.history.length ? <div className="space-y-2">{attendance.history.map((record) => <AttendanceRecordRow key={record.id} record={record} />)}</div> : <GlassCard className="p-5 text-center"><p className="text-xs font-bold">Belum ada catatan absensi</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">Data Check In dan Check Out akan tampil di sini.</p></GlassCard>}
    </section>
    <BaseModal open={Boolean(confirmAction)} onClose={() => setConfirmAction(null)} title={`Konfirmasi ${confirmAction === 'check-in' ? 'Check In' : 'Check Out'}`} subtitle={confirmAction === 'check-in' ? 'Kehadiran akan dicatat bersama lokasi perangkat.' : 'Waktu pulang hari ini akan dicatat.'} size="sm" footer={<div className="flex justify-end gap-2"><ActionButton variant="secondary" onClick={() => setConfirmAction(null)}>Batal</ActionButton><ActionButton variant="primary" loading={attendance.saving} onClick={() => void submit()}>Konfirmasi</ActionButton></div>}><p className="text-xs text-[var(--text-soft)]">Pastikan data yang akan dikirim sudah benar.</p></BaseModal>
    <BaseModal open={Boolean(notice)} onClose={() => setNotice(null)} title={notice?.title} size="sm" footer={<div className="flex justify-end"><ActionButton variant="primary" onClick={() => setNotice(null)}>Mengerti</ActionButton></div>}><p className="text-sm text-[var(--text-soft)]">{notice?.description}</p></BaseModal>
    <BaseModal open={cameraOpen} onClose={closeCamera} title="Ambil Selfie" subtitle="Pastikan wajah terlihat jelas." size="md" footer={<div className="flex justify-end gap-2"><ActionButton variant="secondary" onClick={closeCamera}>Batal</ActionButton><ActionButton variant="primary" onClick={captureSelfie}>Ambil gambar</ActionButton></div>}><div className="overflow-hidden rounded-2xl bg-black"><video ref={videoRef} autoPlay muted playsInline className="aspect-video w-full object-cover" /></div><canvas ref={canvasRef} className="hidden" /></BaseModal>
  </div>;
}
