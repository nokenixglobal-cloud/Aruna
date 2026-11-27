//===========================================================================
//apps\web\app\admin\approvals\[id]\components\CompanySetupApprovalDetail.tsx
//===========================================================================
import { ArrowLeft, BadgeCheck, Building2, Check, FileText, MapPin, PackageCheck, X } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import MapPicker from "@/components/ui/common/MapPicker";
import type { ApprovalDetailResponse } from "@/shared/base-features/approvals-center/legacy/types/approval.types";
import DetailRows from "./DetailRows";
import PricingBreakdown from "./PricingBreakdown";
import { asRecord, displayValue, fileUrl, firstValue, humanizeKey } from "../utils/approval-detail.utils";

type Props = {
  detail: ApprovalDetailResponse;
  mode: "verification" | "activation";
  loading: boolean;
  error: string | null;
  onBack: () => void;
  onApprove: () => void;
  onReject: () => void;
};

export default function CompanySetupApprovalDetail({ detail, mode, loading, error, onBack, onApprove, onReject }: Props) {
  const payload = asRecord(detail.data);
  const application = asRecord(payload.setup_application);
  const company = asRecord(application.company_data);
  const pricing = asRecord(application.pricing_data);
  const verification = asRecord(payload.user_verification);
  const unitsByBusiness = asRecord(application.unit_usaha_data);
  const businessAreas = asRecord(application.business_areas);
  const companyName = firstValue(company, ["nama_perusahaan", "company_name", "nama"]);
  const companyType = firstValue(company, ["company_type_name", "company_type", "tipe_perusahaan", "bentuk_usaha", "company_type_kode"]);
  const companyAddress = firstValue(company, ["company_address", "alamat_perusahaan", "alamat"]);
  const provinceName = firstValue(company, ["provinsi_name", "provinceName"]);
  const regencyName = firstValue(company, ["kabupaten_name", "regencyName"]);
  const latitude = Number(company.latitude);
  const longitude = Number(company.longitude);
  const hasMapPoint = company.latitude != null && company.longitude != null && Number.isFinite(latitude) && Number.isFinite(longitude) && latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
  const companyKnownKeys = new Set([
    "nama_perusahaan", "company_name", "nama", "company_type_kode", "company_type",
    "tipe_perusahaan", "bentuk_usaha", "company_address", "alamat_perusahaan", "alamat",
    "provinsi_id", "provinceId", "provinsi_name", "provinceName", "kabupaten_id", "regencyId",
    "kabupaten_name", "regencyName", "latitude", "longitude",
  ]);
  const extraCompanyDetails = Object.entries(company)
    .filter(([key, value]) => !companyKnownKeys.has(key) && value !== null && value !== undefined && value !== "")
    .map(([key, value]) => [humanizeKey(key), value] as [string, unknown]);
  const unitItems = Object.entries(unitsByBusiness).flatMap(([businessId, value]) =>
    Array.isArray(value) ? value.map((unit: unknown) => ({ businessId, unit: asRecord(unit) })) : [],
  );
  const verificationStatus = String(verification.status || "").toUpperCase();
  const isPending = detail.approval.status === "pending";
  const isVerification = mode === "verification";

  return (
    <div className="space-y-6">
      <PageHeader title={String(companyName || "Pengajuan company premium")} subtitle={isVerification ? "Verifikasi data perusahaan dan dokumen pemilik sebelum pembayaran dibuka." : "Periksa profil perusahaan, unit usaha, paket, dan identitas pemohon sebelum mengaktifkan Company."} actions={<ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={onBack}>Kembali</ActionButton>} />
      {error && <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600">{error}</div>}

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--fg)]"><Building2 size={17} className="text-[var(--primary)]" />Data perusahaan</h2>
            <StatusPill status={detail.approval.status === "pending" ? "warning" : detail.approval.status === "approved" ? "success" : "danger"} label={detail.approval.status === "pending" ? "Menunggu" : detail.approval.status} size="xs" variant="soft" />
          </div>
          <DetailRows entries={[["Nama perusahaan", companyName], ["Bentuk usaha", companyType], ["Provinsi", provinceName], ["Kabupaten / Kota", regencyName], ["Alamat perusahaan", companyAddress], ...extraCompanyDetails]} />
          {application.company_logo && <a href={fileUrl(String(application.company_logo))} target="_blank" rel="noreferrer" className="mt-4 flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3"><img src={fileUrl(String(application.company_logo))} alt="Logo perusahaan" className="h-14 w-14 rounded-xl object-contain" /><span className="text-xs font-semibold text-[var(--text-soft)]">Logo perusahaan · buka ukuran penuh</span></a>}
        </GlassCard>

        <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--fg)]"><BadgeCheck size={17} className="text-[var(--primary)]" />Identitas pemohon</h2>
            <StatusPill status={verificationStatus === "APPROVED" ? "success" : verificationStatus === "PENDING" ? "warning" : "neutral"} label={verificationStatus === "APPROVED" ? "Terverifikasi" : verificationStatus === "PENDING" ? "Menunggu verifikasi" : verificationStatus || "Belum ada verifikasi"} size="xs" variant="soft" />
          </div>
          <DetailRows entries={[
            ["Nama akun", detail.approval.requested_by_name], ["Nama sesuai KTP", verification.full_name_ktp], ["NIK", verification.nik],
            ["Tanggal lahir", verification.birth_date ? String(verification.birth_date).slice(0, 10) : null], ["Alamat KTP", verification.address_ktp],
            ["Email akun", detail.approval.requested_by_email || detail.approval.email], ["Nomor telepon", payload.setup_user_phone],
            ["Diajukan", verification.submitted_at ? new Date(verification.submitted_at).toLocaleString("id-ID") : null],
          ]} />
        </GlassCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[var(--fg)]"><MapPin size={17} className="text-[var(--primary)]" />Unit usaha</h2>
          {unitItems.length ? <div className="space-y-3">{unitItems.map(({ businessId, unit }, index) => {
            const unitName = firstValue(unit, ["nama_unit", "unit_name", "nama"]);
            const unitAddress = firstValue(unit, ["alamat_unit", "unit_address", "alamat"]);
            const pricingBusiness = Array.isArray(pricing.detail) ? pricing.detail.find((row: any) => String(row.id) === businessId) : null;
            const businessName = businessAreas[businessId] || pricingBusiness?.nama || pricingBusiness?.name || "Bidang usaha";
            return <div key={`${businessId}-${index}`} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4"><p className="text-sm font-bold text-[var(--fg)]">{unitName || `Unit usaha ${index + 1}`}</p><p className="mt-1 text-xs text-[var(--text-soft)]">Bidang usaha: {businessName}</p>{unitAddress && <p className="mt-2 text-xs text-[var(--text-soft)]">{displayValue(unitAddress)}</p>}</div>;
          })}</div> : <p className="rounded-xl bg-[var(--surface-soft)] p-4 text-sm text-[var(--text-soft)]">Data unit usaha belum tersedia.</p>}
        </GlassCard>
        <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[var(--fg)]"><PackageCheck size={17} className="text-[var(--primary)]" />Paket dan biaya</h2>
          <PricingBreakdown pricing={pricing} unitsByBusiness={unitsByBusiness} businessAreas={businessAreas} />
        </GlassCard>
      </div>

      <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[var(--fg)]"><FileText size={17} className="text-[var(--primary)]" />Dokumen identitas pemohon</h2>
        <div className="grid gap-4 sm:grid-cols-2">{([ ["Foto KTP", verification.ktp_photo_url], ["Selfie dengan KTP", verification.selfie_photo_url] ] as const).map(([label, path]) => <div key={label} className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]">{path ? <a href={fileUrl(String(path))} target="_blank" rel="noreferrer"><img src={fileUrl(String(path))} alt={label} className="h-64 w-full object-contain" /></a> : <div className="flex h-64 items-center justify-center text-sm text-[var(--text-soft)]">Dokumen belum tersedia</div>}<p className="border-t border-[var(--border-soft)] px-4 py-3 text-xs font-semibold text-[var(--text-soft)]">{label}{path ? " · klik gambar untuk ukuran penuh" : ""}</p></div>)}</div>
      </GlassCard>

      <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[var(--fg)]"><MapPin size={17} className="text-[var(--primary)]" />Titik lokasi perusahaan</h2>
        <div className="border-b border-[var(--border-soft)] pb-4">
          <p className="text-[11px] text-[var(--text-soft)]">Koordinat</p>
          <p className="mt-1 text-sm font-bold tabular-nums text-[var(--fg)]">{hasMapPoint ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` : "Belum ditentukan"}</p>
        </div>
        {hasMapPoint && <div className="mt-4"><MapPicker lat={latitude} lng={longitude} interactive={false} onChange={() => undefined} /></div>}
      </GlassCard>

      <StickyActionCard icon={<Building2 size={18} />} title={isVerification ? "Keputusan Verifikasi Company" : "Keputusan Persetujuan Company"} description={isVerification ? "Persetujuan ini membuka pembayaran. Company belum dibuat atau diaktifkan." : "Persetujuan akhir akan membuat dan mengaktifkan Company setelah pembayaran terkonfirmasi."} actionsClassName="!justify-between sm:!justify-end" actions={<div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:items-center"><ActionButton variant="outline" disabled={loading || !isPending} onClick={onReject} className="justify-center"><X size={15} />{isVerification ? "Minta perbaikan" : "Tolak"}</ActionButton><ActionButton disabled={loading || !isPending} loading={loading} onClick={onApprove} className="justify-center"><Check size={15} />{isVerification ? "Setujui & buka pembayaran" : "Setujui & aktifkan Company"}</ActionButton></div>} />
    </div>
  );
}
