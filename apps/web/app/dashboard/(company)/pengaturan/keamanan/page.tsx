//===========================================================
// apps\web\app\dashboard\(company)\pengaturan\keamanan\page.tsx
//===========================================================

"use client";

import Link from "next/link";
import React from "react";
import {
  Shield,
  Key,
  Users,
  FileSearch,
  Smartphone,
  Globe,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";

export default function KeamananSettingsPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Pengaturan Keamanan"
        subtitle="Kelola keamanan akun, akses pengguna, dan aktivitas sistem"
        icon={<Shield size={24} />}
        className="mt-8" 
      />

      {/* GRID MENU */}
      <div className="grid grid-cols-3 gap-6 mt-6 w-full">
        {/* PASSWORD & AUTENTIKASI */}
        <MenuCard
          title="Password & Autentikasi"
          desc="Atur kebijakan password, masa berlaku, dan autentikasi tambahan."
          icon={<Key size={22} />}
          iconColor="text-indigo-500"
          link="/dashboard/pengaturan/keamanan/password"
        />

        {/* SESSION & PERANGKAT */}
        <MenuCard
          title="Sesi & Perangkat"
          desc="Kelola sesi login aktif dan perangkat yang terhubung ke akun."
          icon={<Smartphone size={22} />}
          iconColor="text-emerald-500"
          link="/dashboard/pengaturan/keamanan/sessions"
        />

        {/* AKSES & PEMBATASAN */}
        <MenuCard
          title="Pembatasan Akses"
          desc="Batasi akses berdasarkan IP, lokasi, atau aturan tertentu."
          icon={<Globe size={22} />}
          iconColor="text-sky-500"
          link="/dashboard/pengaturan/keamanan/access-rules"
        />

        {/* AKTIVITAS & AUDIT LOG */}
        <MenuCard
          title="Audit & Aktivitas"
          desc="Pantau aktivitas pengguna, perubahan data, dan jejak keamanan."
          icon={<FileSearch size={22} />}
          iconColor="text-amber-500"
          link="/dashboard/pengaturan/keamanan/audit-log"
        />

        {/* ROLE SENSITIF */}
        <MenuCard
          title="Akses Sensitif"
          desc="Kontrol tindakan sensitif seperti hapus data, ekspor, dan approval."
          icon={<Users size={22} />}
          iconColor="text-rose-500"
          link="/dashboard/pengaturan/keamanan/sensitive-access"
        />
      </div>
    </div>
  );
}

/* =========================================================
   MENU CARD — REUSABLE & KONSISTEN
   ========================================================= */
function MenuCard({
  title,
  desc,
  icon,
  iconColor,
  titleColor = "text-gray-800 dark:text-gray-100",
  link,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
  iconColor: string;
  titleColor?: string;
  link: string;
}) {
  return (
    <Link href={link}>
      <div
        className="
          p-6 rounded-2xl shadow-xl
          backdrop-blur-lg bg-white/70 dark:bg-white/5
          border border-gray-200/50 dark:border-white/10
          hover:bg-white/90 dark:hover:bg-white/10
          transition block
        "
      >
        <div className="flex items-center gap-3 mb-3">
          <span className={iconColor}>{icon}</span>
          <h2 className={`text-lg font-semibold ${titleColor}`}>
            {title}
          </h2>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          {desc}
        </p>
      </div>
    </Link>
  );
}
