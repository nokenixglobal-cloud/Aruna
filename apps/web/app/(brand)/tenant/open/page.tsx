"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, ShieldCheck, Store } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type Profile = {
  full_name?: string | null;
  nama?: string | null;
  nama_lengkap?: string | null;
  nik?: string | null;
  NIK?: string | null;
  tanggal_lahir?: string | null;
  birth_date?: string | null;
  date_of_birth?: string | null;
  address?: string | null;
  alamat_rumah?: string | null;
  alamat?: string | null;
  address_line?: string | null;
};

function normalizeProfile(payload: any): Profile {
  const source = payload?.profile ?? payload?.data?.profile ?? payload?.data ?? payload ?? {};
  return {
    ...source,
    full_name: source.full_name || source.nama_lengkap || source.nama || "",
    nik: String(source.nik || source.NIK || "").replace(/\D/g, ""),
    tanggal_lahir: source.tanggal_lahir || source.birth_date || source.date_of_birth || "",
    address: source.address || source.alamat_rumah || source.alamat || source.address_line || "",
  };
}

function missingIdentityFields(profile: Profile) {
  const missing: string[] = [];
  if (!profile.full_name?.trim()) missing.push("nama lengkap");
  if (!/^\d{16}$/.test(profile.nik || "")) missing.push("NIK 16 digit");
  if (!profile.tanggal_lahir?.trim()) missing.push("tanggal lahir");
  if (!profile.address?.trim()) missing.push("alamat");
  return missing;
}

export default function OpenStorePage() {
  const router = useRouter();
  const [message, setMessage] = useState("Memeriksa kelengkapan akun…");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const continueOnboarding = async () => {
      try {
        const [profileResponse, applicationResponse, authResponse] = await Promise.all([
          fetch("/api/user/profile", { credentials: "include", cache: "no-store" }),
          fetch(`${API_URL}/tenant/onboarding/mine`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_URL}/auth/user/me`, { credentials: "include", cache: "no-store" }),
        ]);

        const profileBody = await profileResponse.json().catch(() => null);
        const applicationBody = await applicationResponse.json().catch(() => null);
        const authBody = await authResponse.json().catch(() => null);
        if (authResponse.status === 401 || profileResponse.status === 401) {
          router.replace(`/login?next=${encodeURIComponent("/tenant/open")}`);
          return;
        }
        if (!authResponse.ok) {
          throw new Error(authBody?.message || "Status pengajuan usaha gagal diperiksa.");
        }
        if (!profileResponse.ok) {
          throw new Error(profileBody?.message || "Biodata akun gagal dimuat.");
        }

        if (cancelled) return;

        const setupStatus = String(authBody?.user?.status_setup || "").toLowerCase();
        if (setupStatus === "waiting_verification") {
          router.replace("/setup-awal/verification-menunggu");
          return;
        }
        if (setupStatus === "ready_for_payment") {
          router.replace("/setup-awal/payment/method");
          return;
        }
        if (setupStatus === "waiting_approval") {
          router.replace("/setup-awal/waiting-approval");
          return;
        }
        if (setupStatus === "waiting_payment") {
          router.replace("/setup-awal/payment/method");
          return;
        }

        if (!applicationResponse.ok) {
          throw new Error(applicationBody?.message || "Status pengajuan toko gagal dimuat.");
        }

        const application = applicationBody?.application;
        const applicationStatus = String(application?.status || "").toUpperCase();
        if (applicationStatus === "PENDING") {
          router.replace("/setup-awal/tenant-waiting-approval");
          return;
        }
        if (applicationStatus === "APPROVED") {
          router.replace(application?.tenant_id ? "/welcome/tenant" : "/setup-awal/tenant-waiting-approval");
          return;
        }

        const profile = normalizeProfile(profileBody);
        const missingFields = missingIdentityFields(profile);
        if (missingFields.length > 0) {
          sessionStorage.setItem("aruna:store-onboarding:profile-missing", missingFields.join(", "));
          router.replace("/profile/data-diri?next=%2Ftenant%2Fopen");
          return;
        }
        sessionStorage.removeItem("aruna:store-onboarding:profile-missing");

        router.replace("/tenant/tenant-select");
      } catch (cause) {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Alur buka toko gagal dimuat.");
          setMessage("Belum dapat melanjutkan pembukaan toko.");
        }
      }
    };

    void continueOnboarding();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-xl items-center px-4 py-10">
      <GlassCard className="w-full !rounded-3xl !p-7 text-center sm:!p-9">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          {error ? <Store size={25} /> : <LoaderCircle size={25} className="animate-spin" />}
        </div>
        <p className="mt-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
          <ShieldCheck size={14} /> Persiapan Buka Toko
        </p>
        <h1 className="mt-2 text-xl font-extrabold tracking-tight text-[var(--fg)]">{message}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--text-soft)]">
          Kami akan memeriksa biodata Buyer sebelum Anda memilih Dashboard Standar atau Premium.
        </p>
        {error ? (
          <div className="mt-5 space-y-3">
            <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-300">{error}</p>
            <ActionButton variant="outline" onClick={() => window.location.reload()}>Coba lagi</ActionButton>
          </div>
        ) : (
          <div className="mt-6 inline-flex items-center gap-2 text-xs text-[var(--text-soft)]">
            <ArrowRight size={14} /> Menyiapkan langkah berikutnya
          </div>
        )}
      </GlassCard>
    </main>
  );
}
