//==================================================================
// D:\aruna\apps\web\app\(public)\profile\alamat-pembayaran\page.tsx
//==================================================================

"use client";

import Link from "next/link";
import GlassCard from "@/components/ui/cards/GlassCard";
import { MapPin, CreditCard } from "lucide-react";

export default function AlamatPembayaranPage() {
  const items = [
    {
      title: "Alamat Pengiriman",
      desc: "Kelola alamat pengiriman pesanan",
      href: "/profile/addresses",
      icon: MapPin,
    },
    {
      title: "Metode Pembayaran",
      desc: "Atur kartu, rekening, atau e-wallet",
      href: "/profile/payments",
      icon: CreditCard,
    },
  ];

  return (
    <div className="-mt-4 grid md:grid-cols-2 gap-6">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link key={item.title} href={item.href}>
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
          </Link>
        );
      })}
    </div>
  );
}
