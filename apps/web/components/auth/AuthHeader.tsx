//========================================
// apps/web/components/auth/AuthHeader.tsx
//========================================

"use client";

import Image from "next/image";

export default function AuthHeader() {
  return (
    <header
      className="
        relative
        overflow-hidden
        bg-[var(--brand-primary)]
        transition-colors
        duration-300
      "
    >

      {/* =================================================
          PAPUA BACKGROUND
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          bg-cover
          bg-center
        "
        style={{
          backgroundImage:
            "url('/papua.png')",
        }}
      />


      {/* =================================================
          THEME OVERLAY
      ================================================= */}

      <div
        className="
          absolute
          inset-0
          bg-[var(--brand-primary)]
          opacity-20
          mix-blend-multiply
          dark:mix-blend-screen
        "
      />


      {/* =================================================
          AMBIENT THEME GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -right-24
          -top-24
          h-64
          w-64
          rounded-full
          opacity-30
          blur-3xl
        "
        style={{
          background:
            "var(--accent)",
        }}
      />


      {/* =================================================
          HEADER CONTENT
      ================================================= */}

      <div
        className="
          relative
          z-10
          mx-auto
          flex
          max-w-7xl
          items-center
          justify-between
          px-6
          py-5
          lg:px-10
        "
      >

        {/* =================================================
            BRAND
        ================================================= */}

        <div
          className="
            flex
            items-center
            gap-3
          "
        >

          {/* LOGO */}

          <div
            className="
              flex
              h-11
              w-11
              items-center
              justify-center
              overflow-hidden
            "
          >

            <Image
              src="/company/logo-app.png"
              alt="Aruna"
              width={44}
              height={44}
              priority
              className="
                h-full
                w-full
                object-contain
              "
            />

          </div>


          {/* BRAND NAME */}

          <div
            className="
              leading-tight
            "
          >

            <p
              className="
                text-base
                font-extrabold
                tracking-[0.16em]
                text-[var(--brand-primary)]
              "
            >
              ARUNA
            </p>

            <p
              className="
                text-[11px]
                font-semibold
                text-[var(--text-soft)]
              "
            >
              PT. Aruna Nokenix Global
            </p>

          </div>

        </div>


        {/* =================================================
            STATUS
        ================================================= */}

        <div
          className="
            hidden
            items-center
            gap-2
            rounded-full
            border
            border-white/30
            bg-white/30
            px-4
            py-2
            text-[11px]
            font-semibold
            text-[var(--brand-primary)]
            shadow-sm
            backdrop-blur-md
            sm:flex
          "
        >

          <span
            className="
              relative
              flex
              h-2
              w-2
            "
          >

            {/* PULSE */}

            <span
              className="
                absolute
                inline-flex
                h-full
                w-full
                animate-ping
                rounded-full
                opacity-50
              "
              style={{
                background:
                  "var(--success)",
              }}
            />

            {/* DOT */}

            <span
              className="
                relative
                inline-flex
                h-2
                w-2
                rounded-full
              "
              style={{
                background:
                  "var(--success)",
                boxShadow:
                  "0 0 10px var(--success)",
              }}
            />

          </span>

          Business Setup

        </div>

      </div>


      {/* =================================================
          BOTTOM ACCENT
      ================================================= */}

      <div
        className="
          absolute
          bottom-0
          left-1/2
          h-px
          w-2/3
          -translate-x-1/2
          opacity-70
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              var(--accent),
              transparent
            )
          `,
        }}
      />

    </header>
  );
}