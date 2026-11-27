"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Building2, CreditCard, Globe2, MapPin, Pencil, Store } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SmartImage from "@/components/ui/common/SmartImage";
import { fetchCompanyUnit } from "../services/companyUnit.service";
import type { CompanyUnit } from "../types/companyUnit.types";
import { formatUnitAddress, formatUnitTime, getUnitSector } from "../utils/companyUnit.utils";

export default function UnitUsahaDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const [unit, setUnit] = useState<CompanyUnit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchCompanyUnit(id)
      .then((data) => { if (active) setUnit(data); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Detail unit usaha gagal dimuat."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="space-y-6 px-2 pb-24"><PageHeader title="Detail Unit Usaha" subtitle="Memuat informasi unit usaha..." icon={<Store size={22} />} /><div className="grid gap-5 lg:grid-cols-2">{[1, 2, 3, 4].map((item) => <GlassCard key={item} className="h-52 animate-pulse rounded-3xl bg-[var(--surface-soft)]" />)}</div></div>;
  if (error || !unit) return <div className="space-y-5 px-2 pb-24"><PageHeader title="Detail Unit Usaha" subtitle="Informasi unit tidak tersedia." icon={<Store size={22} />} /><GlassCard className="space-y-4 rounded-3xl p-6"><p role="alert" className="text-sm text-[var(--danger)]">{error || "Unit usaha tidak ditemukan."}</p><ActionButton variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => router.push("/dashboard/company-profile/unit-usaha")}>Kembali ke daftar</ActionButton></GlassCard></div>;

  const bankAccounts = Array.isArray(unit.bank_accounts) ? unit.bank_accounts as any[] : [];
  const paymentMethods = Array.isArray(unit.payment_methods) ? unit.payment_methods as any[] : [];
  const latitude = Number(unit.shipping_latitude);
  const longitude = Number(unit.shipping_longitude);
  const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude) && (latitude !== 0 || longitude !== 0);
  const mapHref = hasCoordinates ? `https://www.google.com/maps?q=${latitude},${longitude}` : "";

  return <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
    <PageHeader
      title="Detail Unit Usaha"
      subtitle="Identitas, alamat operasional, dan informasi layanan unit usaha."
      icon={<Building2 size={22} />}
      gradient
      className="mt-3"
      actions={<div className="flex gap-2"><ActionButton variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => router.push("/dashboard/company-profile/unit-usaha")}>Kembali</ActionButton><ActionButton variant="primary" icon={<Pencil size={16} />} onClick={() => router.push(`/dashboard/company-profile/unit-usaha/edit/${unit.unit_uuid}`)}>Edit Unit</ActionButton></div>}
    />

    <GlassCard className="relative overflow-hidden rounded-3xl p-0">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--success)] to-[var(--brand-primary)]" />
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] sm:h-24 sm:w-24"><SmartImage src={unit.unit_logo || "/placeholder.png"} alt={unit.unit_name || "Logo unit usaha"} className="h-full w-full object-cover" /></div>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${unit.is_active ? "bg-[var(--success)]/10 text-[var(--success)]" : "bg-[var(--surface-soft)] text-[var(--text-soft)]"}`}>{unit.is_active ? "Unit aktif" : "Unit nonaktif"}</span><span className="rounded-full bg-[var(--brand-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">{getUnitSector(unit as any)}</span></div><h1 className="mt-3 truncate text-2xl font-extrabold tracking-tight sm:text-3xl">{unit.unit_name || "Unit Usaha"}</h1>{unit.tagline && <p className="mt-1 text-sm text-[var(--text-soft)]">{unit.tagline}</p>}</div>
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3 sm:min-w-48"><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Bidang usaha</p><p className="mt-1 text-sm font-semibold">{getUnitSector(unit as any)}</p></div>
      </div>
      {unit.banner && <div className="relative h-36 border-t border-[var(--border-soft)] sm:h-48"><SmartImage src={unit.banner} alt={`Banner ${unit.unit_name || "unit usaha"}`} className="h-full w-full object-cover" /></div>}
    </GlassCard>

    <div className="grid items-start gap-5 lg:grid-cols-2">
      <DetailSection title="Informasi usaha" icon={<Store size={18} />}>
        <DetailRow label="Nama unit" value={unit.unit_name} />
        <DetailRow label="Tagline" value={unit.tagline} />
        <DetailRow label="Deskripsi" value={unit.description} />
        <DetailRow label="Email" value={unit.email} />
        <DetailRow label="Telepon" value={unit.telepon} />
        <DetailRow label="Jam operasional" value={`${formatUnitTime(unit.jam_buka)} – ${formatUnitTime(unit.jam_tutup)}`} />
      </DetailSection>

      <DetailSection title="Alamat & pickup kurir" icon={<MapPin size={18} />}>
        <DetailRow label="Alamat lengkap" value={formatUnitAddress(unit as any)} />
        <DetailRow label="Kode pos pickup" value={unit.shipping_postal_code} />
        <DetailRow label="Koordinat" value={hasCoordinates ? `${latitude.toFixed(7)}, ${longitude.toFixed(7)}` : null} />
        {mapHref && <a href={mapHref} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand-primary)] hover:underline"><MapPin size={15} /> Buka titik pickup di Google Maps</a>}
      </DetailSection>

      <DetailSection title="Keuangan & pembayaran" icon={<CreditCard size={18} />} description="Informasi rekening ditampilkan di sini. Pengelolaannya dilakukan melalui modul Keuangan.">
        {unit.bank_name || unit.bank_account || unit.bank_holder ? <><DetailRow label="Nama bank" value={unit.bank_name} /><DetailRow label="Nomor rekening" value={unit.bank_account} /><DetailRow label="Atas nama" value={unit.bank_holder} /></> : null}
        {bankAccounts.map((account, index) => <DetailRow key={account.id || index} label={account.account_name || account.name || `Rekening ${index + 1}`} value={[account.bank_name, account.account_number, account.account_holder].filter(Boolean).join(" · ")} />)}
        {paymentMethods.length > 0 && <div className="pt-2"><p className="text-xs font-semibold text-[var(--text-soft)]">Metode pembayaran</p><div className="mt-2 flex flex-wrap gap-2">{paymentMethods.map((method, index) => <span key={method.id || index} className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-medium">{method.name || method.method_name || method.code || "Metode pembayaran"}</span>)}</div></div>}
        {!unit.bank_name && !unit.bank_account && !unit.bank_holder && bankAccounts.length === 0 && paymentMethods.length === 0 && <p className="text-sm text-[var(--text-soft)]">Informasi rekening dan metode pembayaran belum tersedia.</p>}
      </DetailSection>

      <DetailSection title="Media sosial" icon={<Globe2 size={18} />}>
        <DetailRow label="Instagram" value={unit.instagram} />
        <DetailRow label="Facebook" value={unit.facebook} />
        <DetailRow label="TikTok" value={unit.tiktok} />
      </DetailSection>
    </div>
  </div>;
}

function DetailSection({ title, icon, description, children }: { title: string; icon: React.ReactNode; description?: string; children: React.ReactNode }) {
  return <GlassCard className="space-y-4 rounded-3xl p-5 sm:p-6"><div className="flex items-start gap-3"><span className="rounded-xl bg-[var(--brand-primary-soft)] p-2.5 text-[var(--brand-primary)]">{icon}</span><div><h2 className="font-bold">{title}</h2>{description && <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{description}</p>}</div></div><div className="divide-y divide-[var(--border-soft)]">{children}</div></GlassCard>;
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return <div className="grid gap-1 py-3 first:pt-0 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4"><span className="text-xs font-medium text-[var(--text-soft)]">{label}</span><span className={`break-words text-sm ${value ? "text-[var(--fg)]" : "italic text-[var(--text-soft)]"}`}>{value || "Belum diisi"}</span></div>;
}
