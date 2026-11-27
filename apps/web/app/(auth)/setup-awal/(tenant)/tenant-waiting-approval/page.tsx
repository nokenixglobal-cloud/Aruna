//===============================================================
// apps/web/app/(auth)/setup-awal/(tenant)/tenant-waiting-approval/page.tsx
//===============================================================

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock3, RefreshCw, ShieldCheck, Store } from "lucide-react";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TenantSetupStepper from "@/components/setup-awal/TenantSetupStepper";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
type Application = { id: string; store_name: string; status: "WAITING_VERIFICATION" | "WAITING_PAYMENT" | "PENDING" | "APPROVED" | "REJECTED"; rejection_reason?: string | null; tenant_id?: string | null; submitted_at?: string };

export default function TenantWaitingApprovalPage() {
  const router = useRouter();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setChecking(true);
    try {
      const response = await fetch(`${API}/tenant/onboarding/mine`, { credentials: "include", cache: "no-store" });
      if (response.status === 401) return router.replace("/login");
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new Error(body?.message || "Status pengajuan tidak dapat dimuat.");
      const current = body?.application as Application | null;
      setApplication(current);
      if (current?.status === "WAITING_PAYMENT") router.replace("/setup-awal/payment");
      if (current?.status === "APPROVED" && current.tenant_id) router.replace("/welcome/tenant");
      if (!current) router.replace("/setup-awal/tenant-create");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Status pengajuan gagal dimuat.");
    } finally {
      setLoading(false);
      setChecking(false);
    }
  }, [router]);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), 6000);
    return () => clearInterval(timer);
  }, [refresh]);

  if (loading) return <div className="mx-auto w-full max-w-5xl space-y-5"><TenantSetupStepper currentStep={5} /><div className="p-10 text-center text-sm text-[var(--text-soft)]">Memeriksa pengajuan toko…</div></div>;

  const rejected = application?.status === "REJECTED";
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
    <TenantSetupStepper currentStep={application?.status === "WAITING_VERIFICATION" ? 3 : application?.status === "WAITING_PAYMENT" ? 4 : 5} applicationStatus={application?.status} />
    <OnboardingCard className="min-h-0 p-6 sm:p-9">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-5 flex justify-center">
          <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${rejected ? "bg-rose-500/10 text-rose-600" : "bg-[var(--brand-primary-soft)] text-[var(--primary)]"}`}>
            {rejected ? <AlertCircle size={29} /> : <Clock3 size={29} />}
          </div>
        </div>
        <OnboardingHeader align="center" eyebrow="Dashboard Standar · Pengajuan toko" title={rejected ? "Perlu perbaikan" : application?.status === "PENDING" ? "Pembayaran diterima" : "Dokumen sedang diverifikasi"} subtitle={rejected ? "Mohon perbaiki data sesuai catatan Super Admin, lalu kirim kembali pengajuan." : application?.status === "PENDING" ? "Pembayaran berhasil. Super Admin sedang meninjau pengajuan akhir sebelum tenant diaktifkan." : "Foto KTP, selfie, dan data toko Anda sedang diperiksa oleh Super Admin. Pembayaran dibuka setelah verifikasi dokumen disetujui."} />

        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Store size={19} /></div>
            <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Nama toko</p><p className="truncate text-sm font-bold text-[var(--fg)]">{application?.store_name || "Pengajuan toko"}</p></div>
            <span className={`ml-auto rounded-full px-3 py-1 text-[10px] font-bold ${rejected ? "bg-rose-500/10 text-rose-600" : "bg-amber-500/10 text-amber-700"}`}>{rejected ? "Perlu perbaikan" : application?.status === "PENDING" ? "Menunggu approval aktivasi" : "Menunggu verifikasi dokumen"}</span>
          </div>
          {rejected && <div className="mt-4 rounded-xl border border-rose-500/15 bg-rose-500/5 p-4"><p className="text-xs font-bold text-rose-700">Catatan peninjau</p><p className="mt-1 text-sm leading-6 text-[var(--fg)]">{application?.rejection_reason || "Silakan tinjau kembali data dan dokumen Anda."}</p></div>}
          {!rejected && <div className="mt-4 flex items-start gap-3 rounded-xl bg-[var(--brand-primary-soft)]/60 p-4"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-[var(--primary)]" /><p className="text-xs leading-5 text-[var(--text-soft)]">{application?.status === "PENDING" ? "Tenant dan akses Dashboard Standar baru dibuat setelah approval aktivasi disetujui." : "Setelah verifikasi dokumen disetujui, Anda akan diarahkan untuk menyelesaikan pembayaran paket."} Pemeriksaan status berjalan otomatis.</p></div>}
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl bg-rose-500/10 p-3 text-xs text-rose-700">{error}</p>}
        <div className="mt-6 flex flex-col-reverse justify-center gap-3 sm:flex-row">
          {rejected ? <ActionButton onClick={() => router.push("/setup-awal/tenant-create")}>Perbaiki pengajuan</ActionButton> : <ActionButton variant="outline" onClick={() => void refresh()} disabled={checking}><span className="inline-flex items-center gap-2">{checking ? <RefreshCw size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}Periksa status</span></ActionButton>}
          <ActionButton variant="outline" onClick={() => router.push("/marketplace")}>Kembali ke marketplace</ActionButton>
        </div>
        {!rejected && <p className="mt-5 text-center text-[10px] leading-5 text-[var(--text-soft)]">Anda akan diarahkan otomatis ke halaman sambutan setelah disetujui.</p>}
      </div>
    </OnboardingCard>
    </div>
  );
}
