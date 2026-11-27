//=====================================
// apps\web\app\(auth)\welcome\page.tsx
//=====================================

"use client";

import {
  Check,
  ChevronRight,
  Crown,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function WelcomePage() {
  const router = useRouter();

  const [user, setUser] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL!;

  /* =====================================================
     LOAD USER
  ===================================================== */

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(
          `${API_URL}/auth/user/me`,
          {
            credentials: "include",
          },
        );

        if (res.status === 401) {
          router.replace("/login");
          return;
        }

        const data =
          await res.json();

        const u =
          data?.user;

        if (!u) {
          router.replace("/login");
          return;
        }

        if (!u.is_approved) {
          router.replace(
            "/setup-awal/waiting-approval",
          );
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
  }, [
    router,
    API_URL,
  ]);

  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {
    return (
      <div
        className="
          flex
          min-h-screen
          items-center
          justify-center
          bg-[var(--background)]
          text-[var(--text-soft)]
        "
      >
        <div className="flex items-center gap-3">
          <span
            className="
              h-2
              w-2
              animate-pulse
              rounded-full
              bg-[var(--primary)]
            "
          />

          <span className="text-sm">
            Memuat sistem…
          </span>
        </div>
      </div>
    );
  }

  /* =====================================================
     UI
  ===================================================== */

  return (
    <main
      className="
        relative
        overflow-hidden
        bg-[var(--background)]
        px-0
        pt-0
        pb-10
      "
    >
      {/* =================================================
          MAIN CARD
      ================================================= */}

      <GlassCard
        className="
          relative
          mx-auto
          flex
          w-full
          max-w-2xl
          flex-col
          overflow-hidden
          rounded-[32px]
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          p-6
          shadow-2xl
          sm:p-8
          lg:p-10
        "
      >

        {/* =================================================
            TOP ACCENT
        ================================================= */}

        <div
          className="
            absolute
            left-0
            right-0
            -top-5
            h-1
          "
          style={{
            background: `
              linear-gradient(
                90deg,
                var(--primary),
                var(--accent)
              )
            `,
          }}
        />

        {/* =================================================
            BRAND / PREMIUM BADGE
        ================================================= */}

        <div
          className="
            mb-6
            flex
            justify-center
          "
        >
          <div
            className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-[var(--primary)]/20
              bg-[var(--brand-primary-soft)]
              px-3
              py-1.5
              text-[10px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-[var(--primary)]
            "
          >
            <Crown size={13} />

            Premium Business
          </div>
        </div>

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-4 text-center">

          <h1
            className="
              text-lg
              font-bold
              leading-tight
              text-[var(--primary)]
              sm:text-xl
            "
          >
            {user?.nama || "Pengguna"}
          </h1>

          <p
            className="
              mt-1
              text-[11px]
              leading-4
              text-[var(--text-soft)]
            "
          >
            Akun bisnis Anda telah resmi diaktifkan
          </p>

        </div>

        {/* =================================================
            SUCCESS STATUS
        ================================================= */}

        <div
          className="
            relative
            mb-7
            overflow-hidden
            rounded-2xl
            border
            border-[var(--success)]/20
            bg-[var(--success)]/10
            p-5
          "
        >

          <div
            className="
              flex
              items-start
              gap-3
            "
          >

            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--success)]/15
                text-[var(--success)]
              "
            >
              <ShieldCheck
                size={18}
              />
            </div>

            <div className="min-w-0">

              <p
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                Akun Bisnis Aktif
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-muted)]
                "
              >
                Perusahaan yang Anda daftarkan
                telah disetujui dan aktif sebagai
                <strong className="text-[var(--fg)]">
                  {" "}Tenant Bisnis
                </strong>
                {" "}di dalam sistem Aruna.
              </p>

            </div>

          </div>

        </div>

        {/* =================================================
            ACCESS
        ================================================= */}

        <div className="mb-7">

          <div
            className="
              mb-3
              flex
              items-center
              gap-2
            "
          >
            <Sparkles
              size={15}
              className="text-[var(--primary)]"
            />

            <h2
              className="
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              Hak & Akses Anda
            </h2>
          </div>

          <div
            className="
              grid
              gap-2
              sm:grid-cols-2
            "
          >

            {[
              "Akses penuh Dashboard Premium",
              "Kelola unit usaha & struktur organisasi",
              "Manajemen keuangan, aset & laporan",
              "Kontrol akses tim & approval sistem",
            ].map((item) => (

              <div
                key={item}
                className="
                  flex
                  items-start
                  gap-2.5
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-3
                  py-3
                "
              >

                <span
                  className="
                    mt-0.5
                    flex
                    h-4
                    w-4
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-[var(--success)]/15
                    text-[var(--success)]
                  "
                >
                  <Check
                    size={10}
                    strokeWidth={3}
                  />
                </span>

                <span
                  className="
                    text-[11px]
                    leading-4
                    text-[var(--text-muted)]
                  "
                >
                  {item}
                </span>

              </div>

            ))}

          </div>

        </div>

        {/* =================================================
            NEXT ACTION
        ================================================= */}

        <div
          className="
            space-y-3
            border-t
            border-[var(--border-soft)]
            pt-6
          "
        >

          <ActionButton
            className="
              w-full
              justify-center
            "
            onClick={() =>
              router.push(
                "/dashboard",
              )
            }
          >
            Masuk ke Dashboard

            <ChevronRight
              size={16}
            />
          </ActionButton>

          <button
            type="button"
            onClick={() =>
              router.push(
                "/dashboard/company-profile",
              )
            }
            className="
              group
              flex
              w-full
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-3
              text-xs
              font-semibold
              text-[var(--fg)]
              transition-all
              duration-200
              hover:border-[var(--primary)]
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--primary)]
              focus:outline-none
              focus:ring-2
              focus:ring-[var(--primary)]/30
            "
          >
            Lengkapi Profil Perusahaan

            <ChevronRight
              size={14}
              className="
                transition-transform
                group-hover:translate-x-0.5
              "
            />
          </button>

        </div>

        {/* =================================================
            FOOTNOTE
        ================================================= */}

        <p
          className="
            mt-6
            text-center
            text-[10px]
            leading-4
            text-[var(--text-soft)]
          "
        >
          Sistem siap digunakan.
          <br />
          Selamat mengelola usaha Anda
          bersama Aruna.
        </p>

      </GlassCard>

    </main>
  );
}