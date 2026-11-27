//=======================================
// apps/web/app/(auth)/welcome/layout.tsx
//=======================================

"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Check, ShieldCheck, Store } from "lucide-react";

import AuthHeader from "@/components/auth/AuthHeader";
import PublicFooter from "@/components/public/footer/PublicFooter";
import { OnboardingGuide } from "@/components/onboarding/OnboardingGuide";

export default function WelcomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const standardTenantWelcome = pathname === "/welcome/tenant";
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">

      {/* =================================================
          HEADER
      ================================================= */}

      <AuthHeader />


      {/* =================================================
          MAIN
      ================================================= */}

      <main
        className="
          relative
          flex-1
          overflow-hidden
          bg-[var(--bg)]
          transition-colors
          duration-300
        "
      >

        {/* =================================================
            PRIMARY GLOW
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            -left-40
            top-20
            h-96
            w-96
            rounded-full
            bg-[var(--primary)]
            opacity-[0.08]
            blur-3xl
          "
        />

        {/* =================================================
            ACCENT GLOW
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            -right-40
            bottom-20
            h-96
            w-96
            rounded-full
            bg-[var(--accent)]
            opacity-[0.08]
            blur-3xl
          "
        />

        {/* =================================================
            CONTENT
        ================================================= */}

        <div
          className="
            relative
            z-10
            mx-auto
            grid
            min-h-[calc(100vh-180px)]
            max-w-7xl
            grid-cols-1
            items-start
            gap-12
            px-6
            pt-6
            pb-12
            sm:px-8
            lg:grid-cols-2
            lg:px-10
            lg:py-12
          "
        >

          {/* ===============================================
              LEFT : WELCOME & SETUP GUIDE
          =============================================== */}

          <section
            className="
              hidden
              lg:flex
            "
          >
            {standardTenantWelcome ? (
              <div className="my-auto w-full rounded-[28px] border border-[var(--border-soft)] bg-[var(--card)]/80 p-7 shadow-xl backdrop-blur-xl sm:p-9">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Store size={23} /></div>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[var(--primary)]">Dashboard Standar</p>
                <h2 className="mt-3 text-3xl font-bold leading-tight text-[var(--fg)]">Usaha Anda siap melangkah lebih jauh.</h2>
                <p className="mt-3 text-sm leading-6 text-[var(--text-soft)]">Pengajuan usaha dan identitas telah ditinjau. Sekarang Anda dapat mulai menata toko dan aktivitas penjualan di Aruna.</p>
                <div className="mt-7 space-y-3">
                  {["Persetujuan Super Admin tercatat", "Toko standar telah aktif", "Akses dashboard siap digunakan"].map((item) => (
                    <div key={item} className="flex items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-3 text-xs font-medium text-[var(--text-soft)]"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600"><Check size={14} /></span>{item}</div>
                  ))}
                </div>
                <div className="mt-7 flex items-center gap-2 text-[10px] font-semibold text-[var(--text-soft)]"><ShieldCheck size={14} className="text-[var(--primary)]" />Akses usaha sesuai persetujuan tenant standar</div>
              </div>
            ) : <OnboardingGuide />}
          </section>


          {/* ===============================================
              RIGHT : PAGE CONTENT
          =============================================== */}

            <section
              className="
                flex
                w-full
                items-start
                justify-center
              "
            >
            <div className="w-full max-w-xl">
              {children}
            </div>
          </section>

        </div>

      </main>


      {/* =================================================
          FOOTER
      ================================================= */}

      <footer
        className="
          border-t
          border-[var(--border-soft)]
          bg-[var(--surface)]
          text-[var(--fg)]
          transition-colors
          duration-300
        "
      >
        <PublicFooter />
      </footer>

    </div>
  );
}
