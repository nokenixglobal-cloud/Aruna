//===============================================
//apps\web\app\profile\data-diri\selesai\page.tsx
//===============================================
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, MapPin, Sparkles, Store, UserRound } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import GlassCard from "@/components/ui/cards/GlassCard";

type Address = { id: string; address_line?: string; recipient_name?: string; phone?: string; is_primary?: boolean };

export default function BuyerProfileCompletePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<any>(null);
  const [address, setAddress] = useState<Address | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [profileResponse, addressResponse] = await Promise.all([
        fetch("/api/user/profile", { credentials: "include", cache: "no-store" }),
        fetch("/api/user/addresses", { credentials: "include", cache: "no-store" }),
      ]);
      const [profileBody, addressBody] = await Promise.all([
        profileResponse.json().catch(() => null),
        addressResponse.json().catch(() => null),
      ]);
      if (!profileResponse.ok) throw new Error(profileBody?.message || "Biodata gagal dimuat.");
      if (!addressResponse.ok) throw new Error(addressBody?.message || "Alamat pengiriman gagal dimuat.");
      const source = profileBody?.profile ?? profileBody?.data?.profile ?? profileBody?.data ?? profileBody ?? {};
      const rows: Address[] = Array.isArray(addressBody) ? addressBody : addressBody?.data ?? [];
      setProfile(source);
      setAddress(rows.find((row) => row.is_primary) || rows[0] || null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ringkasan akun gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const nextPath = searchParams.get("next") || "/tenant/open";
  const legacyCompletionPath = nextPath.split("?")[0] === "/profile/data-diri/verification";
  const safeNext = !legacyCompletionPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
    ? nextPath
    : "/tenant/open";
  const profileReady = Boolean(
    String(profile?.full_name || profile?.nama_lengkap || "").trim().length >= 2 &&
    String(profile?.phone || profile?.no_hp || "").replace(/\D/g, "").length >= 6 &&
    /^\d{16}$/.test(String(profile?.nik || "").replace(/\D/g, "")) &&
    (profile?.tanggal_lahir || profile?.birth_date) &&
    String(profile?.address || profile?.alamat_rumah || "").trim(),
  );
  const addressReady = Boolean(address?.is_primary && address.recipient_name?.trim() && address.phone?.trim() && address.address_line?.trim());
  const continueTo = !profileReady
    ? `/profile/data-diri/biodata-pribadi?next=${encodeURIComponent(safeNext)}`
    : !addressReady
      ? `/profile/data-diri/alamat-pengiriman?next=${encodeURIComponent(safeNext)}`
      : safeNext;
  const label = !profileReady ? "Lengkapi Biodata" : !addressReady ? "Pilih Alamat Pengiriman" : "Lanjutkan";
  const backToAddress = () => router.push(`/profile/data-diri/alamat-pengiriman?next=${encodeURIComponent(safeNext)}`);

  return <div className="space-y-5 pb-8">
    <GlassCard className="!rounded-3xl !p-5 sm:!p-7">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><CheckCircle2 size={24} /></span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">STEP 4 · SELESAI</p>
          <h2 className="mt-1 text-lg font-extrabold tracking-tight text-[var(--fg)]">Data Buyer siap digunakan</h2>
          <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">Biodata pribadi dan alamat pengiriman sudah tersimpan.</p>
        </div>
      </div>
      {loading ? <p className="mt-5 text-sm text-[var(--text-soft)]">Memeriksa kelengkapan data…</p> : error ? <p role="alert" className="mt-5 rounded-xl bg-rose-500/5 p-3 text-sm text-rose-700">{error}</p> : <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Summary icon={UserRound} title="Biodata Pribadi" value={profileReady ? "Lengkap" : "Perlu dilengkapi"} />
        <Summary icon={MapPin} title="Alamat Pengiriman" value={addressReady ? "Alamat utama tersedia" : "Belum dipilih"} />
      </div>}
    </GlassCard>
    {profileReady && addressReady ? (
      <button type="button" disabled={loading || !!error} onClick={() => router.push(continueTo)} aria-label="Mulai bisnis Anda di Aruna" className="group relative isolate w-full overflow-hidden rounded-3xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)]/45 p-5 text-left transition hover:border-[var(--brand-primary)]/40 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-60 sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-[var(--brand-primary)]/10 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-primary)] text-white shadow-lg shadow-[var(--brand-primary)]/20"><Sparkles size={22} /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">Peluang untuk Anda</p>
              <h3 className="mt-1 text-base font-extrabold text-[var(--fg)] sm:text-lg">Mulai bisnis Anda di Aruna</h3>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--text-soft)]">Buka toko untuk mulai menjual, atau daftarkan perusahaan untuk mengelola usaha dengan fitur bisnis yang lebih lengkap. Pilih jalur yang paling sesuai; data usaha dilengkapi pada tahap berikutnya.</p>
              <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-semibold text-[var(--text-soft)]"><span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--card)]/70 px-2.5 py-1"><Store size={12} />Buka toko</span><span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--card)]/70 px-2.5 py-1"><Building2 size={12} />Daftarkan perusahaan</span></div>
            </div>
          </div>
          <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--card)]/80 text-[var(--brand-primary)] transition group-hover:translate-x-1"><ArrowRight size={18} /></span>
        </div>
      </button>
    ) : !loading && !error ? (
      <div className="flex justify-end"><ActionButton variant="primary" onClick={() => router.push(continueTo)}><span className="inline-flex items-center gap-2"><ArrowRight size={16} />{label}</span></ActionButton></div>
    ) : null}

    <StickyActionCard
      icon={<CheckCircle2 size={17} />}
      title="Step 4 · Selesai"
      description="Kembali ke tahap sebelumnya jika ingin memperbarui alamat pengiriman."
      className="w-full"
      actionsClassName="flex w-full justify-end [&>button]:w-full sm:[&>button]:w-auto"
      actions={<ActionButton variant="outline" disabled={loading} onClick={backToAddress}><span className="inline-flex items-center gap-2"><ArrowLeft size={15} />Kembali</span></ActionButton>}
    />
  </div>;
}

function Summary({ icon: Icon, title, value }: { icon: typeof UserRound; title: string; value: string }) {
  return <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-4">
    <Icon size={17} className="text-[var(--brand-primary)]" />
    <div><p className="text-xs font-bold text-[var(--fg)]">{title}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{value}</p></div>
  </div>;
}
