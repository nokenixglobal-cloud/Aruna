//==============================================
// D:\aruna\apps\web\app\admin\settings\page.tsx
//==============================================

"use client";

import { useState } from "react";
import AdminGuard from "../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import {
  Settings,
  DollarSign,
  FileText,
  Bell,
  Palette,
  Layers,
  Wallet,
  Building2 
} from "lucide-react";
import Link from "next/link";

export default function AdminSettingsPage() {
  const settingsMenu = [
    {
      title: "Akun Kas / Rekening",
      description: "Atur daftar akun kas & rekening yang digunakan pada transaksi",
      href: "/admin/settings/system-accounts",
      icon: <Wallet className="w-8 h-8" />,
      color: "text-indigo-500",
    },
    {
      title: "Bentuk Badan Usaha",
      description: "Kelola master bentuk badan usaha (PT, CV, Firma, UD, dll).",
      icon: <Building2 className="w-8 h-8" />,
      href: "/admin/settings/company-types",
    },
    {
      title: "Bidang Usaha",
      description:
        "Kelola master bidang usaha / sektor operasional yang tersedia di sistem.",
      icon: <Layers className="w-8 h-8" />,
      href: "/admin/settings/bidang-usaha",
    },
    {
      title: "Pengaturan Harga",
      description: "Atur struktur harga tahunan untuk aktivasi & unit usaha.",
      icon: <DollarSign className="w-8 h-8" />,
      href: "/admin/settings/pricing",
    },
    {
      title: "Template Dokumen",
      description: "Kelola template surat, dokumen, dan kontrak.",
      icon: <FileText className="w-8 h-8" />,
      href: "/admin/settings/template-documents",
    },
    {
      title: "Notifikasi & Pesan",
      description: "Pengaturan notifikasi sistem & broadcast pesan.",
      icon: <Bell className="w-8 h-8" />,
      href: "/admin/settings/notifications",
    },
    {
      title: "Branding Sistem",
      description: "Logo, warna, dan branding portal dashboard.",
      icon: <Palette className="w-8 h-8" />,
      href: "/admin/settings/branding",
    },
  ];

  return (
    <AdminGuard>
      <div className="space-y-8">
        <PageHeader
          title="Pengaturan Sistem"
          subtitle="Sesuaikan aturan & konfigurasi inti dashboard Aruna"
          icon={<Settings className="w-10 h-10 text-teal-400" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-6">
          {settingsMenu.map((item) => (
            <Link key={item.title} href={item.href}>
              <InteractiveCard className="h-full p-6 cursor-pointer transition-all hover:scale-[1.015] hover:border-teal-400/40 dark:hover:border-teal-300/40">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-teal-500/10 dark:bg-teal-400/10 text-teal-500 dark:text-teal-300">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              </InteractiveCard>
            </Link>
          ))}
        </div>
      </div>
    </AdminGuard>
  );
}
