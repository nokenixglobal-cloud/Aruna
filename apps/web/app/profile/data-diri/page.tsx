//=======================================
//apps\web\app\profile\data-diri\page.tsx
//=======================================
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CalendarDays, CheckCircle2, Fingerprint, Home, Mail, MapPin, Phone, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

type IdentityProfile = {
  full_name?: string;
  email?: string;
  phone?: string;
  nik?: string;
  npwp?: string;
  tanggal_lahir?: string;
  tempat_lahir?: string;
  address?: string;
  alamat_rumah?: string;
  provinsi?: string;
  kabupaten?: string;
  kecamatan?: string;
  desa?: string;
};

type ShippingAddress = {
  id: string;
  label?: string;
  recipient_name?: string;
  phone?: string;
  address_line?: string;
  rt_rw?: string;
  village?: string;
  district?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  delivery_notes?: string;
  is_primary?: boolean;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
function displayValue(text?: string | null) {
  return String(text || "").trim() || "Belum diisi";
}

function isProfileComplete(profile: IdentityProfile) {
  return Boolean(
    (profile.full_name || "").trim().length >= 2 &&
      (profile.phone || "").replace(/\D/g, "").length >= 6 &&
      /^\d{16}$/.test((profile.nik || "").replace(/\D/g, "")) &&
      profile.tanggal_lahir &&
      (profile.address || profile.alamat_rumah || "").trim(),
  );
}

export default function IdentityOverviewPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<IdentityProfile>({});
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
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
      if (!profileResponse.ok) throw new Error(profileBody?.message || "Biodata tidak dapat dimuat.");
      if (!addressResponse.ok) throw new Error(addressBody?.message || "Alamat pengiriman tidak dapat dimuat.");

      const source = profileBody?.profile ?? profileBody?.data?.profile ?? profileBody?.data ?? profileBody ?? {};
      setProfile({
        ...source,
        full_name: source.full_name || source.nama_lengkap || source.nama || "",
        phone: source.phone || source.no_hp || "",
        nik: source.nik || source.NIK || "",
        tanggal_lahir: source.tanggal_lahir || source.birth_date || source.date_of_birth || "",
        address: source.address || source.alamat_rumah || source.alamat || source.address_line || "",
      });
      const addressRows = Array.isArray(addressBody) ? addressBody : addressBody?.data ?? [];
      setAddresses(addressRows);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ringkasan identitas tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const complete = useMemo(() => isProfileComplete(profile), [profile]);
  const primaryAddress = addresses.find((address) => address.is_primary) || addresses[0] || null;
  const addressComplete = Boolean(primaryAddress?.is_primary && primaryAddress.recipient_name?.trim() && primaryAddress.phone?.trim() && primaryAddress.address_line?.trim());
  const requestedNext = searchParams.get("next") || "/tenant/open";
  const safeNext = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/tenant/open";
  const continueFlow = () => {
    router.push(`/profile/data-diri/biodata-pribadi?next=${encodeURIComponent(safeNext)}`);
  };

  return (
    <div className="space-y-5 pb-8">
      <header className="flex items-start gap-3 px-1 py-1">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <UserRound size={20} />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">Step 1 · Ringkasan</p>
          <h2 className="mt-1 text-base font-bold text-[var(--fg)]">Biodata dan Alamat Pengiriman</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Pastikan informasi kontak dan alamat siap digunakan saat berbelanja.</p>
        </div>
      </header>

      {loading ? (
        <div className="py-8 text-center text-sm text-[var(--text-soft)]">Memuat ringkasan identitas…</div>
      ) : error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/15 bg-rose-500/5 p-4 text-sm text-rose-700 dark:text-rose-300">
          <span>{error}</span><ActionButton variant="outline" onClick={() => void load()}>Coba lagi</ActionButton>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
            <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2"><UserRound size={16} className="text-[var(--brand-primary)]" /><h3 className="text-sm font-bold text-[var(--fg)]">Biodata Pribadi</h3><span className={`ml-auto rounded-full px-2.5 py-1 text-[10px] font-bold ${complete ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{complete ? "Lengkap" : "Perlu dilengkapi"}</span></div>
              <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                <SummaryItem icon={UserRound} label="Nama lengkap" value={profile.full_name} />
                <SummaryItem icon={Mail} label="Email" value={profile.email} />
                <SummaryItem icon={Phone} label="Nomor HP" value={profile.phone} />
                <SummaryItem icon={Fingerprint} label="NIK" value={profile.nik} />
                <SummaryItem icon={CalendarDays} label="Tempat, tanggal lahir" value={[profile.tempat_lahir, profile.tanggal_lahir?.slice(0, 10)].filter(Boolean).join(", ")} />
                <SummaryItem icon={Fingerprint} label="NPWP" value={profile.npwp} />
                <SummaryItem icon={Home} label="Alamat" value={profile.address || profile.alamat_rumah} />
                <SummaryItem icon={MapPin} label="Wilayah" value={[profile.desa, profile.kecamatan, profile.kabupaten, profile.provinsi].filter(Boolean).join(", ")} />
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2"><MapPin size={16} className="text-[var(--brand-primary)]" /><h3 className="text-sm font-bold text-[var(--fg)]">Alamat Pengiriman</h3><span className={`ml-auto rounded-full px-2.5 py-1 text-[10px] font-bold ${addressComplete ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{addressComplete ? "Alamat utama tersedia" : "Belum tersedia"}</span></div>
              {primaryAddress ? <div className="grid gap-3 sm:grid-cols-2">
                <SummaryItem icon={UserRound} label="Penerima" value={[primaryAddress.recipient_name, primaryAddress.phone].filter(Boolean).join(" · ")} />
                <SummaryItem icon={Home} label={primaryAddress.is_primary ? "Alamat utama" : "Alamat tersimpan"} value={[primaryAddress.address_line, primaryAddress.rt_rw, primaryAddress.village, primaryAddress.district, primaryAddress.city, primaryAddress.province, primaryAddress.postal_code].filter(Boolean).join(", ")} />
                {primaryAddress.delivery_notes && <SummaryItem icon={MapPin} label="Catatan kurir" value={primaryAddress.delivery_notes} />}
              </div> : <p className="text-xs leading-5 text-[var(--text-soft)]">Tambahkan alamat utama agar siap digunakan saat melakukan transaksi.</p>}
            </section>
        </div>
      )}

      <StickyActionCard
        icon={<CheckCircle2 size={17} />}
        title={complete && addressComplete ? "Akun Buyer siap" : "Lanjutkan kelengkapan akun"}
        description="Periksa data akun, lalu lanjutkan ke tahap Biodata Pribadi."
        className="w-full"
        actionsClassName="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end [&>button]:w-full sm:[&>button]:w-auto"
        actions={<ActionButton variant="primary" disabled={loading || !!error} onClick={continueFlow}><span className="inline-flex items-center gap-2">Lanjutkan<ArrowRight size={16} /></span></ActionButton>}
      />
    </div>
  );
}

function SummaryItem({ icon: Icon, label, value: itemValue }: { icon: LucideIcon; label: string; value?: string | null }) {
  return <div className="flex min-w-0 items-start gap-2.5">
    <Icon size={14} className="mt-0.5 shrink-0 text-[var(--text-muted)]" />
    <div className="min-w-0"><p className="text-[10px] text-[var(--text-muted)]">{label}</p><p className="mt-0.5 break-words text-xs font-semibold text-[var(--fg)]">{displayValue(itemValue)}</p></div>
  </div>;
}
