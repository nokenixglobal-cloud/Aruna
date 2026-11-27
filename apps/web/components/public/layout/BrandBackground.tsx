//======================================================
// apps/web/components/public/layout/BrandBackground.tsx
//======================================================

"use client";

import React from "react";

export default function BrandBackground({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <div
      className="
        min-h-screen
        w-full
        bg-[var(--bg)]
        text-[var(--fg)]
        transition-colors
        duration-300
      "
    >


      {/* =================================================
          TOP BRAND HEADER
      ================================================= */}

      <header
        className="
          relative
          overflow-hidden
          bg-[var(--brand-primary)]
        "
      >

        {/* PAPUA BACKGROUND */}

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


        {/* THEME OVERLAY */}

        <div
          className="
            absolute
            inset-0
            bg-[var(--brand-primary-soft)]
            backdrop-blur-[1px]
          "
        />


        {/* LOGO AREA */}

        <div
          className="
            relative
            z-20
            flex
            items-center
            px-10
            py-8
          "
        >

          <div
            className="
              flex
              items-center
              gap-3
            "
          >

            <div
              className="
                flex
                h-12
                w-12
                items-center
                justify-center
                overflow-hidden
                rounded-xl
                bg-[var(--card)]
                shadow-lg
              "
            >

              <img
                src="/company/logo-app.png"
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
                flex
                flex-col
                leading-tight
              "
            >

              <span
                className="
                  text-lg
                  font-extrabold
                  tracking-[0.18em]
                  text-[var(--fg)]
                "
              >
                ARUNA
              </span>


              <span
                className="
                  text-sm
                  font-semibold
                  text-[var(--text-soft)]
                "
              >
                PT. Aruna Nokenix Global
              </span>


            </div>

          </div>


        </div>


        {/* HEADER HEIGHT */}

        <div
          className="
            h-6
          "
        />


      </header>



      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <section
        className="
          bg-[var(--brand-primary)]
          text-white
          transition-colors
          duration-300
        "
      >

        <div
          className="
            mx-auto
            max-w-7xl
            px-10
            py-[clamp(1.5rem,5vh,5rem)]
          "
        >

          {children}

        </div>


      </section>



      {/* =================================================
          PREMIUM FOOTER
      ================================================= */}

      <footer
        className="
          relative
          overflow-hidden
          border-t
          border-[var(--border-soft)]
          bg-[var(--surface)]
          transition-colors
          duration-300
        "
      >


        {/* GLOW */}

        <div
          className="
            pointer-events-none
            absolute
            inset-0
            opacity-20
          "
          style={{
            background:
              `
              radial-gradient(
                circle at center,
                var(--brand-primary),
                transparent 65%
              )
              `,
          }}
        />



        <div
          className="
            relative
            mx-auto
            max-w-7xl
            px-10
            py-12
          "
        >



          {/* BRAND */}

          <div
            className="
              mb-10
              text-center
            "
          >

            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              PT. Aruna Nokenix Global
            </p>


            <p
              className="
                mt-1
                text-xs
                italic
                text-[var(--text-soft)]
              "
            >
              "tagline apk"
            </p>


          </div>




          {/* SUPPORT */}

          <div
            className="
              mb-6
              text-center
            "
          >

            <p
              className="
                text-sm
                font-semibold
                text-[var(--text-soft)]
              "
            >
              Didukung oleh
            </p>

          </div>




          {/* KADIN */}

          <div
            className="
              mb-8
              flex
              justify-center
            "
          >

            <div
              className="
                flex
                items-center
                gap-10
                opacity-90
              "
            >

              <img
                src="/sponsor/kadin-ind.png"
                alt="KADIN Indonesia"
                className="
                  h-16
                  object-contain
                "
              />


              <img
                src="/sponsor/kadin-pbd.png"
                alt="KADIN Papua Barat Daya"
                className="
                  h-16
                  object-contain
                "
              />


            </div>

          </div>




          {/* DESCRIPTION */}

          <p
            className="
              mx-auto
              mb-10
              max-w-2xl
              text-center
              text-xs
              leading-relaxed
              text-[var(--text-soft)]
            "
          >
            Mitra strategis dalam pengembangan ekosistem usaha
            dan ekonomi daerah.
          </p>




          {/* PARTNERS */}

          <div
            className="
              flex
              flex-wrap
              items-center
              justify-center
              gap-10
              opacity-90
            "
          >

            {[
              "mandiri-logo.png",
              "bri-logo.png",
              "bni-logo.png",
              "bca-logo.png",
              "permata-logo.png",
            ].map(
              (logo) => (
                <img
                  key={logo}
                  src={`/sponsor/${logo}`}
                  alt={logo}
                  className="
                    h-8
                    object-contain
                    transition-opacity
                    hover:opacity-70
                  "
                />
              ),
            )}

          </div>




          {/* COPYRIGHT */}

          <div
            className="
              mt-12
              text-center
              text-[11px]
              text-[var(--text-muted)]
            "
          >
            © {new Date().getFullYear()}
            {" "}
            Aruna Marketplace • All rights reserved
          </div>


        </div>


      </footer>


    </div>
  );
}