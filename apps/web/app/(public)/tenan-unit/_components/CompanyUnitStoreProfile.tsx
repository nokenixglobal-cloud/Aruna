//========================================================================
//apps\web\app\(public)\tenan-unit\_components\CompanyUnitStoreProfile.tsx
//========================================================================

"use client";

import { Building2, MapPin, PackageOpen, Store } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

export default function CompanyUnitStoreProfile({
  name,
  location,
  address,
  productCount,
  companyName,
  companyLogo,
}: {
  name: string;
  location: string;
  address: string;
  productCount: number;
  companyName: string;
  companyLogo: string | null;
}) {
  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
      <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
        <div className="mb-5 flex items-start gap-3">
          <IconWrapper icon={Store} variant="primary" size={19} className="!h-10 !w-10 !rounded-2xl" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">Profil unit usaha</p>
            <h2 className="mt-1 text-lg font-extrabold text-[var(--fg)]">Tentang {name}</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">Unit usaha ini mengelola etalase dan produk yang ditampilkan.</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <GlassCard className="!rounded-2xl !bg-[var(--surface-soft)]/60 !p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[var(--text-soft)]"><IconWrapper icon={MapPin} variant="primary" size={14} className="!h-7 !w-7 !rounded-lg" /> Lokasi usaha</div>
            <p className="mt-2 font-semibold text-[var(--fg)]">{location || "Lokasi belum dicantumkan"}</p>
            {address && <p className="mt-1 line-clamp-3 text-sm leading-5 text-[var(--text-soft)]">{address}</p>}
          </GlassCard>
          <GlassCard className="!rounded-2xl !bg-[var(--surface-soft)]/60 !p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[var(--text-soft)]"><IconWrapper icon={PackageOpen} variant="primary" size={14} className="!h-7 !w-7 !rounded-lg" /> Etalase marketplace</div>
            <p className="mt-2 font-semibold text-[var(--fg)]">Company Unit</p>
            <p className="mt-1 text-sm leading-5 text-[var(--text-soft)]">{productCount} produk dipublikasikan di etalase ini.</p>
          </GlassCard>
        </div>
      </GlassCard>

      <GlassCard className="!rounded-3xl !bg-gradient-to-br !from-[var(--brand-primary-soft)]/80 !via-[var(--card)] !to-[var(--card)] !p-5 sm:!p-6">
        <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-[var(--brand-primary)]/5 blur-2xl" />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]"><IconWrapper icon={Building2} variant="primary" size={14} className="!h-7 !w-7 !rounded-lg" /> Company induk</div>
          <div className="mt-5 flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] shadow-sm">
              {companyLogo ? <img src={companyLogo} alt={`Logo ${companyName || "Company"}`} className="h-full w-full object-contain p-2" /> : <Building2 size={25} className="text-[var(--brand-primary)]" />}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--text-soft)]">Dikelola di bawah</p>
              <h2 className="mt-1 break-words text-lg font-extrabold leading-tight text-[var(--fg)]">{companyName || "Nama company belum tersedia"}</h2>
            </div>
          </div>
          <p className="mt-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]/75 p-4 text-sm leading-6 text-[var(--text-soft)]">Company induk menaungi unit usaha ini di marketplace.</p>
        </div>
      </GlassCard>
    </section>
  );
}
