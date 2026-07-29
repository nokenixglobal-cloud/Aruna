//=============================================================
//D:\aruna\apps\web\app\(public)\onboarding\welcome\page.tsx
//==============================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function WelcomePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL!;

  // ================= LOAD USER =================
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_URL}/auth/user/me`, {
          credentials: "include",
        });

        if (res.status === 401) {
          router.replace("/login");
          return;
        }

        const data = await res.json();
        const u = data?.user;

        if (!u) {
          router.replace("/login");
          return;
        }

        if (!u.is_approved) {
          router.replace("/user/setup-awal/waiting-approval");
          return;
        }

        setUser(u);
      } catch {
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [router, API_URL]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white/60">
        Memuat sistem…
      </div>
    );
  }

  // ================= UI =================
  return (
    <GlassCard className="w-full max-w-xl mx-auto p-10 rounded-3xl shadow-2xl flex flex-col">

      <PageHeader
        title={`Selamat Datang, ${user?.nama || "Pengguna"}`}
        subtitle="Akun bisnis Anda telah resmi diaktifkan"
        centered
        className="mb-8"
      />

      {/* STATUS INFO */}
      <div className="
        mb-8 p-5 rounded-2xl
        bg-[var(--brand-primary-soft)]
        border border-[var(--brand-primary)]
        text-sm
      ">
        🎉 <strong>Selamat!</strong>  
        Anda sekarang berstatus sebagai <strong>Owner</strong>.  
        Perusahaan yang Anda daftarkan telah aktif sebagai
        <strong> Tenant Bisnis</strong> di dalam sistem Aruna.
      </div>

      {/* ROLE & ACCESS */}
      <div className="space-y-4 mb-8 text-sm">
        <div className="font-semibold text-base">
          Hak & Akses Anda:
        </div>
        <ul className="space-y-2 text-[var(--text-muted)]">
          <li>✔️ Akses penuh Dashboard Premium</li>
          <li>✔️ Kelola unit usaha & struktur organisasi</li>
          <li>✔️ Manajemen keuangan, aset & laporan</li>
          <li>✔️ Kontrol akses tim & approval sistem</li>
        </ul>
      </div>

      {/* NEXT ACTION */}
      <div className="space-y-4 mt-auto">
        <ActionButton
          className="w-full"
          onClick={() => router.push("/dashboard")}
        >
          Masuk ke Dashboard
        </ActionButton>

        <button
          onClick={() => router.push("/dashboard/company-profile")}
          className="
            w-full py-3 rounded-xl
            border border-[var(--border)]
            text-sm font-semibold
            hover:bg-[var(--bg-soft)]
            transition
          "
        >
          Lengkapi Profil Perusahaan
        </button>
      </div>

      {/* FOOTNOTE */}
      <p className="mt-8 text-xs text-center text-[var(--text-muted)]">
        Sistem siap digunakan.  
        Selamat mengelola usaha Anda bersama Aruna.
      </p>

    </GlassCard>
  );
}
