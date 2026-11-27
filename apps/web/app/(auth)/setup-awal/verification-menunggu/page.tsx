"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock3, RefreshCw, ShieldCheck } from "lucide-react";
import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
type ReviewStatus = { review_status?: string; verification_status?: string; rejection_reason?: string | null } | null;

export default function CompanyVerificationWaitingPage() {
  const router = useRouter();
  const [verification, setVerification] = useState<ReviewStatus>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`${API}/system/setup-awal/review-status`, { credentials: "include", cache: "no-store" });
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new Error(body?.message || "Status verifikasi gagal dimuat.");
      setVerification(body);
      setError("");
      if (body?.review_status === "verification_approved") router.replace("/setup-awal/payment/method?mode=company");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Status verifikasi gagal dimuat."); }
    finally { setLoading(false); }
  }, [router]);
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const rejected = verification?.review_status === "verification_rejected" || verification?.verification_status === "REJECTED";
  return <OnboardingLayout step={6} totalSteps={7}>
    <div className="mx-auto w-full max-w-4xl">
      <GlassCard className="!rounded-3xl !p-6 text-center sm:!p-10">
        <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${rejected ? "bg-rose-500/10 text-rose-600" : "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"}`}>
          {rejected ? <AlertCircle size={30} /> : verification?.review_status === "verification_approved" ? <CheckCircle2 size={30} /> : <Clock3 size={30} className="animate-[spin_8s_linear_infinite]" />}
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">VERIFIKASI COMPANY</p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--fg)]">{rejected ? "Dokumen perlu diperbaiki" : "Pengajuan sedang diverifikasi"}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[var(--text-soft)]">
          {rejected
            ? "Periksa alasan penolakan, perbarui dokumen, lalu kirim kembali. Pembayaran akan tersedia setelah verifikasi disetujui."
            : "Tim Aruna sedang meninjau dokumen pemilik dan data perusahaan. Anda dapat melanjutkan ke pembayaran setelah pengajuan disetujui."}
        </p>
        {rejected && verification?.rejection_reason && <div className="mx-auto mt-5 max-w-2xl rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-left text-sm leading-6 text-rose-700">{verification.rejection_reason}</div>}
        {error && <p role="alert" className="mt-4 text-xs text-rose-600">{error}</p>}
        {!rejected && <p className="mt-5 inline-flex items-center gap-2 text-xs text-[var(--text-soft)]"><RefreshCw size={13} className={loading ? "animate-spin" : ""} />Status diperbarui otomatis</p>}
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <ActionButton variant="outline" disabled={loading} onClick={() => void refresh()}><span className="inline-flex items-center gap-2"><RefreshCw size={15} />Periksa status</span></ActionButton>
          {rejected && <ActionButton onClick={() => router.push("/setup-awal/dokumen-pemilik?mode=company&next=%2Fsetup-awal%2Fverification-menunggu")}><span className="inline-flex items-center gap-2"><ShieldCheck size={15} />Perbaiki dokumen</span></ActionButton>}
        </div>
      </GlassCard>
    </div>
  </OnboardingLayout>;
}
