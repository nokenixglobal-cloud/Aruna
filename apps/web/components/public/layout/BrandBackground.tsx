//===============================================================
// D:\aruna\apps\web\components\public\layout\BrandBackground.tsx
//===============================================================

"use client";

import React from "react";
import Image from "next/image";

export default function BrandBackground({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full bg-[var(--bg)] text-[var(--fg)]">

      {/* ================= TOP : PUTIH (LOGO) ================= */}
			<header className="relative bg-[var(--brand-primary)] overflow-hidden">
				
				{/* Background Image Papua */}
				<div
					className="absolute inset-0 bg-cover bg-center opacity-100"
					style={{ backgroundImage: "url('/papua.png')" }}
				/>

				{/* Overlay putih biar tetap clean */}
				<div className="absolute inset-0 bg-white/20" />

        {/* LOGO (DI ATAS OVERLAY) */}
        <div className="absolute inset-0 z-20 flex items-center px-10">
          <div className="flex items-center gap-3">
            <img
              src="/company/logo-app.png"
              alt="PT. Aruna Nokenix Global"
              className="w-12 h-12"
            />
            <div className="flex flex-col leading-tight">
              <span
                className="
                  text-lg
                  font-bold
                  tracking-wider
                  text-[var(--brand-primary)]
                "
              >
                ARUNA
              </span>
              <span className="text-[14px] font-semibold text-[var(--text-soft)]">
                PT. Aruna Nokenix Global
              </span>

            </div>
          </div>
        </div>

        {/* CONTENT PLACEHOLDER (TINGGI TETAP) */}
        <div className="relative z-30 max-w-7xl mx-auto px-10 py-10" />

      </header>

      {/* ================= MIDDLE : BRAND STRONG (TRUE FLUID) ================= */}
      <section
        className="
          bg-[var(--brand-primary)]
          text-white
        "
      >
        <div
          className="
            max-w-7xl mx-auto
            px-10
            py-[clamp(1.5rem,5vh,5rem)]
          "
        >
          {children}
        </div>
      </section>

      {/* ================= BOTTOM : PREMIUM FOOTER ================= */}
      <footer
        className="
          relative overflow-hidden
          bg-gradient-to-b from-white to-gray-50
          dark:from-neutral-950 dark:to-black
          border-t border-gray-200 dark:border-neutral-800
          transition-colors
        "
      >
        {/* subtle glow */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.06),transparent_60%)] dark:bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.08),transparent_70%)]" />

        <div className="relative max-w-7xl mx-auto px-10 py-12">

          {/* BRAND */}
          <div className="text-center mb-10">
            <p className="text-sm font-semibold tracking-wide text-gray-800 dark:text-neutral-200">
              PT. Aruna Nokenix Global
            </p>
            <p className="text-xs text-gray-500 dark:text-neutral-400 mt-1 italic">
              “tageline apk”
            </p>
          </div>

          {/* SUPPORT */}
          <div className="text-center mb-6">
            <p className="text-sm font-semibold text-gray-700 dark:text-neutral-300">
              Didukung oleh
            </p>
          </div>

          {/* KADIN */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-10 opacity-90 dark:opacity-80">
              <img src="/sponsor/kadin-ind.png" alt="KADIN Indonesia" className="h-16 object-contain drop-shadow-sm dark:drop-shadow-[0_0_6px_rgba(255,255,255,0.1)]" />
              <img src="/sponsor/kadin-pbd.png" alt="KADIN Papua Barat Daya" className="h-16 object-contain drop-shadow-sm dark:drop-shadow-[0_0_6px_rgba(255,255,255,0.1)]" />
            </div>
          </div>

          {/* REDACTION */}
          <p className="text-xs text-center text-gray-600 dark:text-neutral-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Mitra strategis dalam pengembangan ekosistem usaha dan ekonomi daerah
          </p>

          {/* PARTNERS */}
          <div className="flex flex-wrap justify-center items-center gap-10 opacity-90">
            <img src="/sponsor/mandiri-logo.png" alt="Mandiri" className="h-8 object-contain transition" />
            <img src="/sponsor/bri-logo.png" alt="BRI" className="h-8 object-contain transition" />
            <img src="/sponsor/bni-logo.png" alt="BNI" className="h-8 object-contain transition" />
            <img src="/sponsor/bca-logo.png" alt="BCA" className="h-8 object-contain transition" />
            <img src="/sponsor/permata-logo.png" alt="Permata" className="h-8 object-contain transition" />
          </div>

          {/* COPYRIGHT */}
          <div className="text-center mt-12 text-[11px] text-gray-500 dark:text-neutral-500">
            © {new Date().getFullYear()} Aruna Marketplace • All rights reserved
          </div>
        </div>
      </footer>

    </div>
  );
}
