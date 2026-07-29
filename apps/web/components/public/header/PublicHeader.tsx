//============================================================
// D:\aruna\apps\web\components\public\header\PublicHeader.tsx
//============================================================

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MapPin } from "lucide-react";

import UserMenuPublic from "@/components/public/auth/UserMenuPublic";
import SearchInput from "@/components/ui/forms/SearchInput";
import CartIconPublic from "@/components/ui/header-icons/CartIconPublic";
import ChatIconPublic from "@/components/ui/header-icons/ChatIconPublic";
import NotificationIcon from "@/components/ui/header-icons/NotificationIcon";

import RegionSelector from "@/components/public/header/RegionSelector";
import ProductClassSelector from "@/components/public/header/ProductClassSelector";
import ProductCategorySelector from "@/components/public/header/ProductCategorySelector";
import BrandSelector from "@/components/public/header/BrandSelector";
import VoucherQuickAccess from "@/components/public/header/VoucherQuickAccess";
import EventMenu from "@/components/public/header/EventMenu";
import PromoFilter from "@/components/public/header/PromoFilter";
import RFQQuickAccess from "@/components/public/header/RFQQuickAccess";

export default function PublicHeader() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/user/me`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setIsLoggedIn(!!data?.user?.id))
      .catch(() => setIsLoggedIn(false));
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur bg-white/90 dark:bg-neutral-950/90 border-b border-gray-200 dark:border-neutral-800">
      <div className="w-full px-6 py-3 space-y-3">

        {/* ================= LEVEL 1 ================= */}
        <div className="grid grid-cols-[90px_auto_1fr_auto] items-center gap-6">

          <Link href="/products" className="flex items-center">
            <img src="/logo-app.svg" alt="Nokenix" className="h-11 w-auto object-contain" />
          </Link>

          <div className="flex items-center gap-5 text-sm font-medium text-gray-700 dark:text-gray-200">
            <ProductClassSelector />
            <ProductCategorySelector />
            <BrandSelector />
          </div>

          <div className="relative overflow-hidden px-4 py-1">
            <div className="marquee-wrapper">
              <div className="marquee-track">
                <span>🔥 Gratis Ongkir Papua • Diskon Brand Resmi • Cashback Marketplace • Promo UMKM Lokal 🔥</span>
                <span>🔥 Gratis Ongkir Papua • Diskon Brand Resmi • Cashback Marketplace • Promo UMKM Lokal 🔥</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-end">
            <NotificationIcon to="/notifications" />
            <ChatIconPublic />
            <CartIconPublic />
            <UserMenuPublic />
          </div>
        </div>

        {/* ================= LEVEL 2 ================= */}
        <div className="flex items-center gap-6">

          {/* BLOK FITUR BELANJA */}
          <div className="flex items-center gap-4 shrink-0">
            <RegionSelector />
            <PromoFilter />
            <EventMenu />
            <VoucherQuickAccess />
            <RFQQuickAccess />
          </div>

          {/* BLOK SEARCH (SEKARANG NEMPEL KE RFQ) */}
          <div className="flex items-center gap-2 flex-1 max-w-[950px]">

            <div className="flex-1 max-w-[680px]">
              <SearchInput
                placeholder="Cari produk, brand, tenant..."
                className="border border-gray-300 dark:border-neutral-700 rounded-2xl px-4 py-2"
              />
            </div>

            <Link
              href="/profile/addresses"
              className="w-[200px] flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300 hover:text-emerald-600 transition truncate"
            >
              <MapPin size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">Alamat Pengiriman...</span>
            </Link>

          </div>
        </div>
      </div>

      <style jsx>{`
        .marquee-wrapper { overflow: hidden; white-space: nowrap; }
        .marquee-track {
          display: inline-flex;
          gap: 4rem;
          animation: scrollMarquee 22s linear infinite;
        }
        .marquee-track span {
          font-size: 1.05rem;
          font-weight: 700;
          color: rgb(16 185 129);
        }
        @keyframes scrollMarquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </header>
  );
}
