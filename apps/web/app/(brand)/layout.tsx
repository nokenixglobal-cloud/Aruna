//======================================================
// apps/web/app/(auth)/setup-awal/layout.tsx
//======================================================

"use client";

import React from "react";

import AuthHeader from "@/components/auth/AuthHeader";
import PublicFooter from "@/components/public/footer/PublicFooter";

export default function SetupAwalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="
        min-h-screen
        bg-[var(--bg)]
        text-[var(--fg)]
        transition-colors
        duration-300
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <AuthHeader />

      {/* =================================================
          MAIN CONTENT
          
          Background HANYA mengikuti:
          --bg

          Tidak menggunakan:
          --primary
          --accent
          --brand-primary-soft
      ================================================= */}

      <main
        className="
          relative
          min-h-[calc(100vh-180px)]
          overflow-hidden
          bg-[var(--bg)]
          text-[var(--fg)]
          transition-colors
          duration-300
        "
      >
        {/* =================================================
            CONTENT
        ================================================= */}

        <div
          className="
            relative
            z-10
            mx-auto
            flex
            min-h-[calc(100vh-180px)]
            max-w-7xl
            items-center
            justify-center
            px-6
            py-10
            sm:px-8
            lg:px-10
            lg:py-14
          "
        >
          <section
            className="
              flex
              w-full
              items-center
              justify-center
            "
          >
            <div
              className="
                w-full
                max-w-6xl
              "
            >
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