//==============================================================
// D:\aruna\apps\web\components\public\layout\BrandInfoPanel.tsx
//==============================================================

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
        w-full
        py-16
        px-8
        `,
        className
      )}
    >
      <div className="max-w-7xl mx-auto">

        {/* LOGO & COMPANY */}
        <div className="flex items-center gap-3 mb-10">
          <Image
            src="/company/logo-app.png"
            width={48}
            height={48}
            alt="PT. Aruna Nokenix Global"
          />
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-wide text-[var(--brand-primary)]">
              ARUNA
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              PT. Aruna Nokenix Global
            </p>
          </div>
        </div>

        {/* HERO MESSAGE */}
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-[var(--fg)]">
          Bangun Usaha.<br />
          <span className="text-[var(--brand-primary)]">
            Tumbuh Bersama Aruna.
          </span>
        </h1>

        <p className="mt-4 text-lg text-[var(--text-soft)] max-w-2xl">
          Aruna adalah platform marketplace dan manajemen usaha
          yang membantu pelaku bisnis lokal naik kelas,
          tertata, dan berkelanjutan.
        </p>

        {/* FEATURE LIST */}
        <ul className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
          <li className="flex gap-3">
            <span className="text-[var(--brand-primary)]">✔</span>
            Buka toko dan kelola produk dengan mudah
          </li>
          <li className="flex gap-3">
            <span className="text-[var(--brand-primary)]">✔</span>
            Sistem usaha rapi, transparan, dan terintegrasi
          </li>
          <li className="flex gap-3">
            <span className="text-[var(--brand-primary)]">✔</span>
            Siap berkembang dari UMKM hingga enterprise
          </li>
        </ul>

        {/* INFO / PROMO CARD */}
        <div className="
          mt-12
          max-w-xl
          p-6
          rounded-2xl
          bg-[var(--bg)]
          border border-[var(--border-soft)]
        ">
          <p className="text-sm font-semibold text-[var(--brand-primary)]">
            🔔 Info Terbaru
          </p>
          <p className="mt-2 text-sm text-[var(--text-soft)]">
            Buka toko sekarang dan dapatkan akses fitur
            premium untuk pelaku usaha terverifikasi.
          </p>
        </div>
      </div>
    </section>
  );
}
