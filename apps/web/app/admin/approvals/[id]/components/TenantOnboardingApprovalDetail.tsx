//===============================================================================
//apps\web\app\admin\approvals\[id]\components\TenantOnboardingApprovalDetail.tsx
//===============================================================================
import { ArrowLeft, Check, FileText, Store, X } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import MapPicker from "@/components/ui/common/MapPicker";
import type { TenantApplication } from "../types/types";
import { fileUrl } from "../utils/approval-detail.utils";

type Props = {
  application: TenantApplication;
  loading: boolean;
  error: string | null;
  onBack: () => void;
  onApprove: () => void;
  onReject: () => void;
};

export default function TenantOnboardingApprovalDetail({
  application,
  loading,
  error,
  onBack,
  onApprove,
  onReject,
}: Props) {
  const status = application.status.toLowerCase();
  const isActionable = status === "pending" || status === "waiting_verification";
  const isDocumentReview = status === "waiting_verification";
  const statusLabel = isDocumentReview ? "Menunggu verifikasi dokumen"
    : status === "pending" ? "Menunggu approval aktivasi"
      : status === "approved" ? "Disetujui"
        : status === "rejected" ? "Ditolak" : status;

  return (
    <div className="space-y-6">
      <PageHeader
        title={isDocumentReview ? "Verifikasi dokumen tenant standar" : "Tinjau aktivasi tenant standar"}
        subtitle={isDocumentReview ? "Periksa identitas pemilik dan data toko. Persetujuan tahap ini akan membuka pembayaran, belum membuat tenant aktif." : "Pembayaran sudah diterima. Periksa pengajuan akhir sebelum tenant dibuat dan diaktifkan."}
        actions={<ActionButton variant="secondary" onClick={onBack} className="justify-center"><ArrowLeft size={16} />Kembali</ActionButton>}
      />
      {error && <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600">{error}</div>}

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--fg)]"><Store size={17} className="text-[var(--primary)]" />Data toko & pemohon</h2>
            <StatusPill status={status === "pending" || isDocumentReview ? "warning" : status === "approved" ? "success" : "danger"} label={statusLabel} size="xs" variant="soft" />
          </div>
          <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-3 rounded-2xl bg-[var(--surface-soft)] p-4 text-xs">
            <dt className="text-[var(--text-soft)]">Nama toko</dt><dd className="font-semibold text-[var(--fg)]">{application.store_name}</dd>
            <dt className="text-[var(--text-soft)]">Identitas URL</dt><dd className="text-[var(--fg)]">/{application.slug}</dd>
            <dt className="text-[var(--text-soft)]">Alamat toko</dt><dd className="text-[var(--fg)]">{application.address}, {application.kabupaten_name || application.kabupaten_id}, {application.provinsi_name || application.provinsi_id}</dd>
            <dt className="text-[var(--text-soft)]">Bidang usaha</dt><dd className="font-semibold text-[var(--fg)]">{application.bidang_usaha_name || "Belum dipilih (pengajuan lama)"}</dd>
            <dt className="text-[var(--text-soft)]">Pemohon</dt><dd className="text-[var(--fg)]">{application.full_name}</dd>
            <dt className="text-[var(--text-soft)]">Email</dt><dd className="text-[var(--fg)]">{application.email || "—"}</dd>
            <dt className="text-[var(--text-soft)]">No. HP akun</dt><dd className="text-[var(--fg)]">{application.user_phone || "Nomor HP tidak tersedia"}</dd>
            <dt className="text-[var(--text-soft)]">NIK</dt><dd className="text-[var(--fg)]">{application.nik}</dd>
            <dt className="text-[var(--text-soft)]">Tanggal lahir</dt><dd className="text-[var(--fg)]">{String(application.birth_date).slice(0, 10)}</dd>
            <dt className="text-[var(--text-soft)]">Alamat KTP</dt><dd className="text-[var(--fg)]">{application.identity_address}</dd>
            <dt className="text-[var(--text-soft)]">Diajukan</dt><dd className="text-[var(--fg)]">{new Date(application.submitted_at).toLocaleString("id-ID")}</dd>
            <dt className="text-[var(--text-soft)]">Paket</dt><dd className="text-[var(--fg)]">{application.billing_cycle ? (String(application.billing_cycle).toUpperCase() === "YEARLY" ? "Tahunan" : "Bulanan") : "—"}</dd>
            <dt className="text-[var(--text-soft)]">Titik lokasi toko</dt><dd className="text-[var(--fg)]">{application.latitude != null && application.longitude != null ? `${Number(application.latitude).toFixed(6)}, ${Number(application.longitude).toFixed(6)}` : "Belum ditentukan"}</dd>
            {application.rejection_reason && <><dt className="text-rose-600">Catatan</dt><dd className="text-rose-600">{application.rejection_reason}</dd></>}
          </dl>
        </GlassCard>

        <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[var(--fg)]"><FileText size={17} className="text-[var(--primary)]" />Dokumen identitas</h2>
          <div className="grid grid-cols-2 gap-3">
            {([ ["Foto KTP", application.ktp_photo_url], ["Selfie", application.selfie_photo_url] ] as const).map(([label, path]) => path ? (
              <a key={label} href={fileUrl(path)} target="_blank" rel="noreferrer" className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]">
                <img src={fileUrl(path)} alt={label} className="h-44 w-full object-contain" />
                <p className="border-t border-[var(--border-soft)] px-3 py-2 text-[10px] font-semibold text-[var(--text-soft)]">{label} · buka ukuran penuh</p>
              </a>
            ) : (
              <div key={label} className="flex h-44 items-center justify-center rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 text-center text-xs text-[var(--text-soft)]">{label} sudah dihapus dan perlu diunggah ulang.</div>
            ))}
          </div>
          {application.latitude != null && application.longitude != null && (
            <div className="mt-4 overflow-hidden rounded-2xl">
              <MapPicker lat={Number(application.latitude)} lng={Number(application.longitude)} onChange={() => undefined} interactive={false} />
            </div>
          )}
        </GlassCard>
      </div>

      <StickyActionCard
        icon={<Store size={18} />}
        title="Keputusan Persetujuan"
        description={isDocumentReview ? "Tahap ini hanya memverifikasi dokumen. Jika disetujui, pemohon melanjutkan ke pembayaran." : "Pastikan pembayaran telah diterima dan data akhir sudah sesuai sebelum mengaktifkan tenant."}
        actionsClassName="!justify-between sm:!justify-end"
        actions={
          <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:items-center">
            <ActionButton variant="outline" disabled={loading || !isActionable} onClick={onReject} className="justify-center"><X size={15} />{isDocumentReview ? "Minta perbaikan" : "Tolak"}</ActionButton>
            <ActionButton disabled={loading || !isActionable} loading={loading} onClick={onApprove} className="justify-center"><Check size={15} />{isDocumentReview ? "Setujui verifikasi & buka pembayaran" : "Setujui & aktifkan tenant"}</ActionButton>
          </div>
        }
      />
    </div>
  );
}
