//===========================================
//apps\web\app\(auth)\welcome\tenant\page.tsx
//===========================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, ShieldCheck, Sparkles, Store } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

type Application = { status: string; store_name: string; tenant_id: string | null };

export default function TenantWelcomePage() {
  const router = useRouter();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"}/tenant/onboarding/mine`, { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) return router.replace("/login");
        const body = await response.json().catch(() => null);
        const current = body?.application as Application | null;
        if (!response.ok || current?.status !== "APPROVED" || !current.tenant_id) return router.replace("/setup-awal/tenant-waiting-approval");
        if (active) setApplication(current);
      })
      .catch(() => router.replace("/setup-awal/tenant-waiting-approval"))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router]);

  if (loading || !application) return <div className="p-10 text-center text-sm text-[var(--text-soft)]">Menyiapkan dashboard Anda…</div>;
  const access = ["Kelola produk dan persediaan toko", "Catat pesanan dan transaksi", "Atur profil serta informasi toko", "Mulai berjualan di marketplace Aruna"];
  return (
    <GlassCard className="relative mx-auto w-full max-w-2xl !overflow-hidden !rounded-[30px] !p-6 shadow-2xl sm:!p-9">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]" />
      <div className="mb-6 flex justify-center"><span className="inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/20 bg-[var(--brand-primary-soft)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-[var(--primary)]"><Store size={13} />Dashboard Standar</span></div>
      <div className="mb-5 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600"><ShieldCheck size={28} /></div><h1 className="text-2xl font-bold text-[var(--fg)]">Selamat datang, {application.store_name}</h1><p className="mt-2 text-sm text-[var(--text-soft)]">Pengajuan toko Anda telah disetujui dan Dashboard Standar sudah aktif.</p></div>
      <div className="mb-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5"><p className="flex items-center gap-2 text-sm font-bold text-[var(--fg)]"><Sparkles size={16} className="text-[var(--primary)]" />Akses usaha Anda</p><div className="mt-4 grid gap-2 sm:grid-cols-2">{access.map((item) => <div key={item} className="flex gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] px-3 py-3 text-xs text-[var(--text-soft)]"><Check size={15} className="shrink-0 text-emerald-600" />{item}</div>)}</div></div>
      <ActionButton className="w-full justify-center" onClick={() => router.push(`/dashboard/${application.tenant_id}`)}>Masuk ke Dashboard<ChevronRight size={16} /></ActionButton>
      <p className="mt-4 text-center text-[10px] text-[var(--text-soft)]">Toko Anda telah aktif. Selamat mulai mengelola usaha di Aruna.</p>
    </GlassCard>
  );
}
