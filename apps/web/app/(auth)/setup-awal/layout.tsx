//======================================================
// Shared onboarding shell for company, tenant, billing, identity documents, and organizer routes.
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
          SETUP CONTENT
      ================================================= */}

      <main
        className="
          relative
          min-h-[calc(100vh-64px)]
          overflow-hidden
          bg-[var(--bg)]
          text-[var(--fg)]
          transition-colors
          duration-300
        "
      >

        {/* =================================================
            THEME AMBIENT LIGHT
            Dynamic mengikuti ThemeProvider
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
            opacity-[0.045]
            blur-3xl
          "
        />

        <div
          className="
            pointer-events-none
            absolute
            -right-40
            top-1/3
            h-[30rem]
            w-[30rem]
            rounded-full
            bg-[var(--primary)]
            opacity-[0.035]
            blur-3xl
          "
        />

        <div
          className="
            pointer-events-none
            absolute
            bottom-0
            left-1/2
            h-64
            w-[40rem]
            -translate-x-1/2
            rounded-full
            bg-[var(--accent)]
            opacity-[0.025]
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
            w-full
            max-w-7xl
            px-5
            py-8
            sm:px-8
            sm:py-10
            lg:px-10
            lg:py-12
          "
        >
          {children}
        </div>

      </main>


      {/* =================================================
          FOOTER
      ================================================= */}

      <footer
        className="
          border-t
          border-[var(--border)]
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

