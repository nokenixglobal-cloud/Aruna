//===================================================================
//apps\web\app\(public)\tenan-unit\_components\TenantStoreProfile.tsx
//===================================================================

"use client";

import { MapPin, PackageOpen, Store } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

export default function TenantStoreProfile({
  name,
  location,
  address,
  productCount,
}: {
  name: string;
  location: string;
  address: string;
  productCount: number;
}) {
  return (
    <section>
      <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
        <div className="mb-5 flex items-start gap-3">
          <IconWrapper icon={Store} variant="primary" size={19} className="!h-10 !w-10 !rounded-2xl" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">Profil tenant</p>
            <h2 className="mt-1 text-lg font-extrabold text-[var(--fg)]">Tentang {name}</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">Informasi publik usaha yang mengelola etalase dan produk ini.</p>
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
            <p className="mt-2 font-semibold text-[var(--fg)]">Tenant</p>
            <p className="mt-1 text-sm leading-5 text-[var(--text-soft)]">{productCount} produk dipublikasikan di etalase ini.</p>
          </GlassCard>
        </div>
      </GlassCard>
    </section>
  );
}
