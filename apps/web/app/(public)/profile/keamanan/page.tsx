//=========================================================
// D:\aruna\apps\web\app\(public)\profile\keamanan\page.tsx
//=========================================================

"use client";

import Link from "next/link";
import GlassCard from "@/components/ui/cards/GlassCard";
import { Shield, Monitor, AlertTriangle } from "lucide-react";

export default function KeamananPage() {
  const items = [
    {
      title: "Keamanan Akun",
      desc: "Ubah password dan proteksi akun",
      href: "/profile/security",
      icon: Shield,
    },
    {
      title: "Perangkat Aktif",
      desc: "Kelola sesi login di perangkat lain",
      href: "/profile/sessions",
      icon: Monitor,
    },
    {
      title: "Zona Berbahaya",
      desc: "Hapus akun atau tindakan permanen",
      href: "/profile/danger-zone",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="-mt-4 grid md:grid-cols-2 gap-6">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link key={item.title} href={item.href}>
            <GlassCard className="p-6 flex items-start gap-4 hover:scale-[1.02] transition">
              <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Icon size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  {item.desc}
                </p>
              </div>
            </GlassCard>
          </Link>
        );
      })}
    </div>
  );
}
