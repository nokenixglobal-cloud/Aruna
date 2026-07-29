//=======================================
// D:\aruna\apps\web\app\profile\page.tsx
//=======================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import { Package, TicketPercent, Heart, HelpCircle } from "lucide-react";

export default function ProfileHomePage() {
  const items = [
    {
      title: "Pesanan Saya",
      desc: "Lihat status pesanan dan riwayat belanja",
      icon: Package,
      href: "/orders",
    },
    {
      title: "Voucher & Poin",
      desc: "Gunakan promo dan kumpulkan reward",
      icon: TicketPercent,
      href: "/vouchers",
    },
    {
      title: "Wishlist",
      desc: "Produk yang kamu simpan",
      icon: Heart,
      href: "/wishlist",
    },
    {
      title: "Bantuan",
      desc: "Butuh bantuan? Hubungi kami",
      icon: HelpCircle,
      href: "/help",
    },
  ];

  return (
    <div className="-mt-4 grid md:grid-cols-2 gap-6">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <a key={item.title} href={item.href}>
            <GlassCard className="p-6 flex items-start gap-4 hover:scale-[1.02] transition">
              <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Icon size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  {item.desc}
                </p>
              </div>
            </GlassCard>
          </a>
        );
      })}
    </div>
  );
}
