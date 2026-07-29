//=======================================================
// D:\aruna\apps\web\app\(public)\user\welcome\layout.tsx
//=======================================================

"use client";

import Image from "next/image";
import React from "react";

export default function WelcomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-[var(--fg)] flex flex-col">

      {/* ================= HEADER ================= */}
      <header className="h-[72px] bg-white border-b">
        <div className="h-full max-w-7xl mx-auto px-6 flex items-center justify-between">

          {/* LEFT : BRAND */}
          <div className="flex items-center gap-3">
            <Image
              src="/company/logo-app.png"
              alt="PT Aruna Nokenix Global"
              width={40}
              height={40}
              priority
            />
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-wide">
                ARUNA
              </span>
              <span className="text-[11px] text-[var(--text-soft)]">
                Business Operating System
              </span>
            </div>
          </div>

          {/* RIGHT : STATUS */}
          <div className="hidden md:flex items-center gap-2 text-xs text-green-600 font-semibold">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Akun & Perusahaan Telah Aktif
          </div>

        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main className="flex-1 bg-[var(--brand-primary)]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 px-6 py-16">

          {/* ================= LEFT : CONGRATS & ROLE ================= */}
          <section className="hidden lg:flex flex-col justify-center text-white">

            <h1 className="text-4xl font-bold leading-tight">
              Selamat Datang<br />
              Pemilik Usaha Aruna
            </h1>

            <p className="mt-4 text-lg text-white/90 max-w-xl">
              Akun Anda telah <strong>resmi disetujui</strong> oleh sistem.
              Anda kini berperan sebagai <strong>Owner</strong>,
              dan perusahaan yang Anda daftarkan telah aktif sebagai
              <strong> Tenant Bisnis</strong> di dalam ekosistem Aruna.
            </p>

            {/* ROLE INFO */}
            <div className="mt-8 space-y-3 text-sm text-white/85">
              <p className="font-semibold">
                Status Anda Sekarang:
              </p>
              <ul className="space-y-2">
                <li>✔️ Pemilik Sistem Dashboard Usaha</li>
                <li>✔️ Kontrol penuh atas unit & tim</li>
                <li>✔️ Akses fitur premium & laporan</li>
                <li>✔️ Siap mengembangkan usaha secara profesional</li>
              </ul>
            </div>

            {/* NEXT */}
            <div className="mt-10 text-sm text-white/80 max-w-md">
              Langkah selanjutnya adalah memasuki dashboard utama
              untuk mulai mengelola usaha, tim, keuangan,
              serta seluruh operasional bisnis Anda.
            </div>
          </section>

          {/* ================= RIGHT : PAGE CONTENT ================= */}
          <section className="flex justify-center items-center">
            {children}
          </section>

        </div>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="bg-white px-6 py-6 text-center text-xs text-[var(--text-muted)]">
        © {new Date().getFullYear()} PT. Aruna Nokenix Global ·
        Sistem Operasi Bisnis Terintegrasi
      </footer>

    </div>
  );
}
