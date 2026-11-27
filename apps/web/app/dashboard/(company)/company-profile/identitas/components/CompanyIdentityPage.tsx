//=============================================================================================
//apps\web\app\dashboard\(company)\company-profile\identitas\components\CompanyIdentityPage.tsx
//=============================================================================================

"use client";

import { useState } from "react";
import {
  BadgeCheck, Building2, Facebook, FileCheck2, Globe2, Instagram,
  Mail, MapPin, Music2, PencilLine, Phone, ShieldCheck,
} from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SmartImage from "@/components/ui/common/SmartImage";
import CompanyIdentityDrawer from "./CompanyIdentityDrawer";
import useCompanyIdentity from "../hooks/useCompanyIdentity";
import { getCompanyIdentityCompletion, resolveCompanyLogo } from "../utils/companyIdentity.utils";
import type { CompanyIdentity } from "../types/companyIdentity.types";

export default function CompanyIdentityPage() {
  const { company, loading, error, reload, refresh } = useCompanyIdentity();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const completion = getCompanyIdentityCompletion(company);
  const fullAddress = company
    ? [company.desa_name, company.kecamatan_name, company.kabupaten_name, company.provinsi_name].filter(Boolean).join(" · ")
    : "";

  return (
    <div className="w-full space-y-6 px-2 pb-36 text-[var(--fg)]">
      <PageHeader
        title="Identitas Perusahaan"
        subtitle="Kelola informasi resmi dan profil publik perusahaan dalam satu tempat."
        icon={<Building2 size={23} />}
        gradient
        className="mt-3"
      />

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
          {[1, 2, 3].map((item) => <GlassCard key={item} className="h-48 animate-pulse rounded-3xl bg-[var(--surface-soft)]" />)}
        </div>
      ) : error ? (
        <GlassCard className="space-y-4 rounded-3xl p-6">
          <p role="alert" className="text-sm text-[var(--danger)]">{error}</p>
          <ActionButton variant="secondary" onClick={() => void reload()}>Coba muat kembali</ActionButton>
        </GlassCard>
      ) : company ? (
        <>
          <GlassCard className="relative overflow-hidden rounded-3xl p-0">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--success)] to-[var(--brand-primary)]" />
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
              <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] sm:h-24 sm:w-24">
                {company.company_logo
                  ? <SmartImage src={resolveCompanyLogo(company.company_logo)} alt={`Logo ${company.company_name}`} className="h-full w-full object-contain p-2" />
                  : <Building2 size={32} className="text-[var(--brand-primary)]" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--brand-primary-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-primary)]">{company.company_type_kode || "Bentuk usaha belum dipilih"}</span>
                  {company.code && <span className="rounded-full border border-[var(--border-soft)] px-3 py-1 text-xs font-semibold text-[var(--text-soft)]">Kode · {company.code}</span>}
                </div>
                <h1 className="mt-3 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">{company.company_name || "Nama perusahaan belum diisi"}</h1>
                <p className="mt-1 text-sm text-[var(--text-soft)]">{company.tagline || "Tambahkan tagline untuk memperkenalkan perusahaan Anda."}</p>
                {fullAddress && <p className="mt-3 flex items-start gap-2 text-sm text-[var(--text-soft)]"><MapPin size={16} className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />{fullAddress}</p>}
              </div>
              <div className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4 sm:w-52">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[var(--text-soft)]">Kelengkapan profil</span>
                  <span className="text-sm font-extrabold text-[var(--brand-primary)]">{completion.percent}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--border-soft)]"><div className="h-full rounded-full bg-[var(--brand-primary)] transition-all" style={{ width: `${completion.percent}%` }} /></div>
                <p className="mt-2 text-[11px] text-[var(--text-soft)]">{completion.completed} dari {completion.total} data profil terisi</p>
              </div>
            </div>
          </GlassCard>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard icon={BadgeCheck} label="Kelengkapan identitas" value={`${completion.percent}%`} accent={completion.percent === 100 ? "emerald" : "primary"} description={`${completion.missing} data inti masih perlu dilengkapi`} />
            <SummaryCard icon={FileCheck2} label="Status legalitas" value={company.legalitas_status || "Belum ditinjau"} accent={company.legalitas_status ? "emerald" : "amber"} description={company.verified_at ? `Diverifikasi ${new Date(company.verified_at).toLocaleDateString("id-ID")}` : "Dikelola melalui submenu Legalitas"} />
            <SummaryCard icon={ShieldCheck} label="Status perusahaan" value={company.is_active === false || company.status === 0 ? "Nonaktif" : "Aktif"} accent={company.is_active === false || company.status === 0 ? "red" : "emerald"} description={company.tax_status ? `Pajak · ${company.tax_status}` : "Status operasional perusahaan"} />
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-2">
            <IdentitySection title="Informasi utama" icon={<Building2 size={18} />}>
              <IdentityRow label="Nama perusahaan" value={company.company_name} />
              <IdentityRow label="Bentuk badan usaha" value={company.company_type_name || company.company_type_kode} />
              <IdentityRow label="Tagline" value={company.tagline} />
              <IdentityRow label="Kode perusahaan" value={company.code} />
            </IdentitySection>
            <IdentitySection title="Legalitas utama" icon={<FileCheck2 size={18} />}>
              <IdentityRow label="NPWP" value={company.npwp} />
              <IdentityRow label="NIB" value={company.nib} />
              <p className="pt-3 text-xs leading-5 text-[var(--text-soft)]">Data legalitas dikelola melalui submenu Legalitas.</p>
            </IdentitySection>
            <IdentitySection title="Alamat resmi" icon={<MapPin size={18} />}>
              <IdentityRow label="Alamat detail" value={company.company_address} />
              <IdentityRow label="Desa/Kelurahan" value={company.desa_name} />
              <IdentityRow label="Kecamatan" value={company.kecamatan_name} />
              <IdentityRow label="Kabupaten/Kota" value={company.kabupaten_name} />
              <IdentityRow label="Provinsi" value={company.provinsi_name} />
              <IdentityRow label="Kode Pos" value={company.postal_code} />
            </IdentitySection>
            <IdentitySection title="Kontak perusahaan" icon={<Phone size={18} />}>
              <IdentityRow label="Email" value={company.company_email} icon={<Mail size={15} />} />
              <IdentityRow label="Telepon" value={company.no_telp} icon={<Phone size={15} />} />
              <IdentityRow label="Website" value={company.website} icon={<Globe2 size={15} />} />
            </IdentitySection>
            <IdentitySection title="Media sosial" icon={<Globe2 size={18} />}>
              <IdentityRow label="Instagram" value={company.instagram} icon={<Instagram size={15} />} />
              <IdentityRow label="Facebook" value={company.facebook} icon={<Facebook size={15} />} />
              <IdentityRow label="TikTok" value={company.tiktok} icon={<Music2 size={15} />} />
            </IdentitySection>
          </div>

          <StickyActionCard
            icon={<PencilLine size={19} />}
            title={completion.percent < 100 ? "Lengkapi identitas perusahaan" : "Perbarui identitas perusahaan"}
            description={completion.percent < 100 ? "Lengkapi data agar profil perusahaan tampil lebih tepercaya dan profesional." : "Pastikan informasi perusahaan selalu akurat dan terbaru."}
            action={<ActionButton variant="primary" icon={<PencilLine size={16} />} onClick={() => setDrawerOpen(true)}>{completion.percent < 100 ? "Lengkapi Data" : "Edit Identitas"}</ActionButton>}
          />
          <CompanyIdentityDrawer open={drawerOpen} company={company} onClose={() => setDrawerOpen(false)} onSaved={async () => { await refresh(); }} />
        </>
      ) : (
        <GlassCard className="rounded-3xl p-6"><p className="text-sm text-[var(--text-soft)]">Data Company belum tersedia untuk akun ini.</p></GlassCard>
      )}
    </div>
  );
}

function IdentitySection({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <GlassCard className="space-y-4 rounded-3xl p-5 sm:p-6"><div className="flex items-center gap-3"><span className="rounded-xl bg-[var(--brand-primary-soft)] p-2.5 text-[var(--brand-primary)]">{icon}</span><h2 className="font-bold">{title}</h2></div><div className="divide-y divide-[var(--border-soft)]">{children}</div></GlassCard>;
}

function IdentityRow({ label, value, icon }: { label: string; value?: string | null; icon?: React.ReactNode }) {
  return <div className="grid gap-1 py-3 first:pt-0 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4"><span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-soft)]">{icon}{label}</span><span className={`break-words text-sm ${value ? "text-[var(--fg)]" : "italic text-[var(--text-soft)]"}`}>{value || "Belum diisi"}</span></div>;
}
