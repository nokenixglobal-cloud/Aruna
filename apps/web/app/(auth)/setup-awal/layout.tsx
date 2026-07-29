// ===============================================
// D:\aruna\apps\web\app\setup-awal\layout.tsx
// ===============================================

"use client";

import Image from "next/image";
import React from "react";

export default function SetupAwalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-[var(--fg)]">

      {/* ================= HEADER ================= */}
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

      {/* ================= HERO BAND ================= */}
      <main className="bg-[var(--brand-primary)] py-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 px-6">

          {/* LEFT : BRAND INFO / NARATION */}
          <section className="hidden lg:flex flex-col justify-center text-white">
            <h1 className="text-4xl font-bold leading-tight">
              Aktifkan Dashboard<br />
              Bisnis Premium Anda
            </h1>

            <p className="mt-4 text-lg text-white/90 max-w-xl">
              Anda sedang berada dalam proses pendaftaran
              sistem dashboard bisnis premium Aruna
              yang dirancang untuk usaha yang ingin
              tumbuh lebih profesional, rapi, dan terintegrasi.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-white/80">
              <li>✔️ Manajemen usaha & unit bisnis terstruktur</li>
              <li>✔️ Sistem keuangan, aset, SDM & laporan</li>
              <li>✔️ Approval system & kontrol akses tim</li>
              <li>✔️ Siap untuk skala menengah hingga enterprise</li>
            </ul>

            <div className="mt-10">
              <p className="text-sm font-semibold mb-3">
                Tahapan Aktivasi:
              </p>
              <ol className="space-y-2 text-sm text-white/80 list-decimal list-inside">
                <li>Setup awal data perusahaan</li>
                <li>Pilih metode pembayaran</li>
                <li>Konfirmasi & proses pembayaran</li>
                <li>Menunggu approval sistem</li>
                <li>Dashboard premium siap digunakan</li>
              </ol>
            </div>

            <div className="mt-8 text-xs text-white/70 max-w-md">
              * Proses ini hanya dilakukan satu kali.
              Setelah disetujui, seluruh fitur premium
              akan aktif sesuai paket yang dipilih.
            </div>
          </section>

          {/* RIGHT : AUTH CARD / PAGE CONTENT */}
          <section className="flex justify-center items-center">
            {children}
          </section>

        </div>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="relative overflow-hidden bg-gradient-to-b from-white to-gray-50 border-t border-gray-200">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.06),transparent_60%)]" />

        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <div className="text-center mb-10">
            <p className="text-sm font-semibold tracking-wide text-gray-800">
              PT. Aruna Nokenix Global
            </p>
            <p className="text-xs text-gray-500 mt-1 italic">
              “tageline apk”
            </p>
          </div>

          <div className="text-center mb-6">
            <p className="text-sm font-semibold text-gray-700">
              Didukung oleh
            </p>
          </div>

          <div className="flex justify-center mb-8 gap-10">
            <img src="/sponsor/kadin-ind.png" className="h-16 object-contain" />
            <img src="/sponsor/kadin-pbd.png" className="h-16 object-contain" />
          </div>

          <p className="text-xs text-center text-gray-600 mb-10 max-w-2xl mx-auto">
            Mitra strategis dalam pengembangan ekosistem usaha dan ekonomi daerah
          </p>

          <div className="flex flex-wrap justify-center items-center gap-10">
            <img src="/sponsor/mandiri-logo.png" className="h-8 object-contain" />
            <img src="/sponsor/bri-logo.png" className="h-8 object-contain" />
            <img src="/sponsor/bni-logo.png" className="h-8 object-contain" />
            <img src="/sponsor/bca-logo.png" className="h-8 object-contain" />
            <img src="/sponsor/permata-logo.png" className="h-8 object-contain" />
          </div>

          <div className="text-center mt-12 text-[11px] text-gray-500">
            © {new Date().getFullYear()} Aruna Marketplace • All rights reserved
          </div>
        </div>
      </footer>
    </div>
  );
}
