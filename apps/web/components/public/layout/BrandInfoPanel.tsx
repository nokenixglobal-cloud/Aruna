//=====================================================
// apps/web/components/public/layout/BrandInfoPanel.tsx
//=====================================================

"use client";

import Image from "next/image";
import React from "react";
import clsx from "clsx";

type BrandInfoPanelProps = {
  className?: string;
};

export default function BrandInfoPanel({
  className,
}: BrandInfoPanelProps) {

  return (
    <section
      className={clsx(
        `
        relative
        w-full
        overflow-hidden
        py-20
        px-8
        `,
        className,
      )}
    >

      {/* =================================================
          BACKGROUND GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -left-40
          top-10
          h-96
          w-96
          rounded-full
          opacity-20
          blur-3xl
        "
        style={{
          background:
            "var(--brand-primary)",
        }}
      />

      <div
        className="
          pointer-events-none
          absolute
          -right-40
          bottom-10
          h-96
          w-96
          rounded-full
          opacity-10
          blur-3xl
        "
        style={{
          background:
            "var(--theme-secondary)",
        }}
      />


      <div
        className="
          relative
          mx-auto
          max-w-7xl
        "
      >


        {/* =================================================
            BRAND IDENTITY
        ================================================= */}

        <div
          className="
            mb-10
            flex
            items-center
            gap-4
          "
        >

          <div
            className="
              flex
              h-14
              w-14
              items-center
              justify-center
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              shadow-lg
            "
          >

            <Image
              src="/company/logo-app.png"
              width={56}
              height={56}
              alt="PT. Aruna Nokenix Global"
              className="
                h-full
                w-full
                object-contain
              "
            />

          </div>


          <div
            className="
              leading-tight
            "
          >

            <p
              className="
                text-base
                font-extrabold
                tracking-[0.18em]
                text-[var(--brand-primary)]
              "
            >
              ARUNA
            </p>


            <p
              className="
                mt-1
                text-xs
                text-[var(--text-muted)]
              "
            >
              PT. Aruna Nokenix Global
            </p>

          </div>

        </div>



        {/* =================================================
            HERO
        ================================================= */}

        <div
          className="
            max-w-4xl
          "
        >

          <h1
            className="
              text-4xl
              font-black
              leading-[1.15]
              tracking-tight
              text-[var(--fg)]
              sm:text-5xl
            "
          >

            Bangun Usaha.
            <br />

            <span
              className="
                bg-gradient-to-r
                from-[var(--brand-primary)]
                to-[var(--theme-secondary)]
                bg-clip-text
                text-transparent
              "
            >
              Tumbuh Bersama Aruna.
            </span>

          </h1>


          <p
            className="
              mt-6
              max-w-3xl
              text-lg
              leading-8
              text-[var(--text-soft)]
            "
          >
            Aruna adalah platform marketplace dan
            manajemen usaha yang membantu pelaku bisnis
            lokal berkembang lebih terstruktur,
            profesional, dan berkelanjutan.
          </p>

        </div>



        {/* =================================================
            FEATURE LIST
        ================================================= */}

        <div
          className="
            mt-10
            grid
            grid-cols-1
            gap-4
            md:grid-cols-3
          "
        >

          {[
            "Buka toko dan kelola produk dengan mudah",
            "Sistem usaha rapi, transparan, dan terintegrasi",
            "Siap berkembang dari UMKM hingga enterprise",
          ].map(
            (item) => (

              <div
                key={item}
                className="
                  flex
                  items-start
                  gap-3
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--card)]
                  p-5
                  shadow-sm
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-xl
                "
              >

                <span
                  className="
                    flex
                    h-6
                    w-6
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    text-xs
                    font-bold
                    text-white
                  "
                  style={{
                    background:
                      "var(--brand-primary)",
                  }}
                >
                  ✓
                </span>


                <p
                  className="
                    text-sm
                    leading-6
                    text-[var(--text-soft)]
                  "
                >
                  {item}
                </p>


              </div>

            )
          )}

        </div>




        {/* =================================================
            PROMO CARD
        ================================================= */}

        <div
          className="
            relative
            mt-12
            max-w-xl
            overflow-hidden
            rounded-3xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            p-6
            shadow-xl
          "
        >

          {/* Accent */}

          <div
            className="
              absolute
              left-0
              top-0
              h-full
              w-1
            "
            style={{
              background:
                "var(--brand-primary)",
            }}
          />


          <div
            className="
              pl-3
            "
          >

            <p
              className="
                text-xs
                font-bold
                uppercase
                tracking-[0.16em]
                text-[var(--brand-primary)]
              "
            >
              🔔 Info Terbaru
            </p>


            <p
              className="
                mt-3
                text-sm
                leading-6
                text-[var(--text-soft)]
              "
            >
              Buka toko sekarang dan dapatkan akses
              fitur premium untuk pelaku usaha
              terverifikasi.
            </p>

          </div>

        </div>


      </div>

    </section>
  );
}