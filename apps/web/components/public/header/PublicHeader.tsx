//===================================================
// apps\web\components\public\header\PublicHeader.tsx
//===================================================

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MapPin } from "lucide-react";

import UserMenuPublic from "@/components/auth/UserMenuPublic";
import SearchInput from "@/components/ui/forms/SearchInput";
import CartIconPublic from "@/components/ui/header-icons/CartIconPublic";
import ChatIconPublic from "@/components/ui/header-icons/ChatIconPublic";
import NotificationIcon from "@/components/ui/header-icons/NotificationIcon";

import RegionSelector from "@/components/public/header/RegionSelector";
import ProductCategorySelector from "@/components/public/header/ProductCategorySelector";
import BrandSelector from "@/components/public/header/BrandSelector";
import VoucherQuickAccess from "@/components/public/header/VoucherQuickAccess";
import EventMenu from "@/components/public/header/EventMenu";
import PromoFilter from "@/components/public/header/PromoFilter";
import RFQQuickAccess from "@/components/public/header/RFQQuickAccess";
import { hasRFQMarketplaceAccess } from "@/shared/base-features/rfq-center/rfq-marketplace/utils/rfq-marketplace.utils";
import {
  getSystemIdentity,
  resolveSystemIdentityLogo,
} from "@/app/admin/master/identitas-system/services/system-identity.service";
import type { SystemCompany } from "@/app/admin/master/identitas-system/types/system-identity.types";

type ShippingAddress = {
  id: string;
  address_line?: string | null;
  rt_rw?: string | null;
  village?: string | null;
  district?: string | null;
  city?: string | null;
  province?: string | null;
  postal_code?: string | null;
  is_primary?: boolean;
  is_active?: boolean;
};

type HeaderAnnouncement = { id: string; message: string };

const DEFAULT_HEADER_ANNOUNCEMENTS: HeaderAnnouncement[] = [
  { id: "default-shipping", message: "🔥 Gratis Ongkir Papua" },
  { id: "default-brand", message: "Diskon Brand Resmi" },
  { id: "default-cashback", message: "Cashback Marketplace" },
  { id: "default-promo", message: "Promo UMKM Lokal 🔥" },
];

export default function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [canAccessRFQCenter, setCanAccessRFQCenter] = useState(false);
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [liveSearchActive, setLiveSearchActive] = useState(false);
  const [announcements, setAnnouncements] = useState<HeaderAnnouncement[]>(DEFAULT_HEADER_ANNOUNCEMENTS);
  const [systemIdentity, setSystemIdentity] = useState<SystemCompany | null>(null);
  const [systemLogoFailed, setSystemLogoFailed] = useState(false);
  const systemLogoUrl = resolveSystemIdentityLogo(
    systemIdentity?.logo_url,
    systemIdentity?.updated_at ? Date.parse(systemIdentity.updated_at) : undefined,
  );

  useEffect(() => {
    let cancelled = false;

    getSystemIdentity()
      .then((identity) => {
        if (!cancelled) setSystemIdentity(identity);
      })
      .catch(() => {
        // The system name remains visible if identity data is unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setSystemLogoFailed(false);
  }, [systemLogoUrl]);

  useEffect(() => {
    const syncSearchTerm = () => {
      setSearchTerm(new URLSearchParams(window.location.search).get("q") ?? "");
      setLiveSearchActive(false);
    };
    syncSearchTerm();
    window.addEventListener("popstate", syncSearchTerm);
    return () => window.removeEventListener("popstate", syncSearchTerm);
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

    fetch(`${apiUrl}/public/system/marketplace/header-announcements`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Pengumuman header gagal dimuat.");
        const result = await response.json().catch(() => null);
        const rows = Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : [];
        return rows
          .filter((row: any) => typeof row?.message === "string" && row.message.trim())
          .map((row: any) => ({ id: String(row.id), message: row.message.trim() }));
      })
      .then((rows: HeaderAnnouncement[]) => {
        if (!cancelled) setAnnouncements(rows);
      })
      .catch(() => {
        // Keep default messages visible while the API or database is unavailable.
      });

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!liveSearchActive) return;
    const timer = window.setTimeout(() => {
      const query = searchTerm.trim();
      const target = query ? `/search?q=${encodeURIComponent(query)}` : "/products";
      const current = `${window.location.pathname}${window.location.search}`;
      if (current !== target) router.replace(target, { scroll: false });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [liveSearchActive, router, searchTerm]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLiveSearchActive(false);
    const query = searchTerm.trim();
    if (!query) {
      router.push("/products");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    let cancelled = false;

    const loadUserAndAddress = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
        const userResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/user/me`,
          { credentials: "include", cache: "no-store" },
        );
        const userData = userResponse.ok ? await userResponse.json() : null;
        const loggedIn = Boolean(userData?.user?.id);

        if (cancelled) return;
        setIsLoggedIn(loggedIn);
        setCanAccessRFQCenter(loggedIn && hasRFQMarketplaceAccess(userData?.user));

        if (!loggedIn) {
          setShippingAddress(null);
          return;
        }

        const addressResponse = await fetch("/api/user/addresses", {
          credentials: "include",
          headers,
          cache: "no-store",
        });
        if (!addressResponse.ok) {
          setShippingAddress(null);
          return;
        }

        const addressData = await addressResponse.json();
        const addresses: ShippingAddress[] = Array.isArray(addressData)
          ? addressData
          : Array.isArray(addressData?.data)
            ? addressData.data
            : [];
        const activeAddresses = addresses.filter(
          (address) => address.is_active !== false,
        );

        if (!cancelled) {
          setShippingAddress(
            activeAddresses.find((address) => address.is_primary) ??
              activeAddresses[0] ??
              null,
          );
        }
      } catch {
        if (!cancelled) {
          setIsLoggedIn(false);
          setCanAccessRFQCenter(false);
          setShippingAddress(null);
        }
      }
    };

    loadUserAndAddress();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur bg-white/90 dark:bg-neutral-950/90 border-b border-gray-200 dark:border-neutral-800">
      <div className="w-full px-6 py-1.5 space-y-1">

        {/* ================= LEVEL 1 ================= */}
        <div className="grid grid-cols-[90px_auto_1fr_auto] items-center gap-4">

          <Link href="/products" className="flex min-w-0 items-center">
            {systemLogoUrl && !systemLogoFailed ? (
              <img
                src={systemLogoUrl}
                alt={systemIdentity.name || "Logo sistem"}
                className="h-8 w-auto max-w-[180px] object-contain"
                onError={() => setSystemLogoFailed(true)}
              />
            ) : (
              <span className="truncate text-lg font-bold text-emerald-600">
                {systemIdentity?.name || "Nokenix"}
              </span>
            )}
          </Link>

          <div className="flex items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-200">
            <ProductCategorySelector />
            <BrandSelector />
          </div>

          <div className="relative overflow-hidden px-2 py-0.5">
            {announcements.length > 0 && (
              <div className="marquee-wrapper" aria-label="Pengumuman marketplace">
                <div className="marquee-track">
                  {[...announcements, ...announcements].map((announcement, index) => (
                    <span key={`${announcement.id}-${index}`}>{announcement.message}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 justify-end">
            {isLoggedIn && (
              <>
                <NotificationIcon to="/notifications" />
                <ChatIconPublic />
              </>
            )}
            <CartIconPublic />
            <UserMenuPublic />
          </div>
        </div>

        {/* ================= LEVEL 2 ================= */}
        <div className="flex items-center gap-4">

          {/* BLOK FITUR BELANJA */}
          <div className="flex items-center gap-3 shrink-0">
            <RegionSelector />
            <PromoFilter />
            <EventMenu />
            <VoucherQuickAccess />
            {canAccessRFQCenter && <RFQQuickAccess />}
          </div>

          {/* BLOK SEARCH (SEKARANG NEMPEL KE RFQ) */}
          <div className="flex items-center gap-2 flex-1 max-w-[950px]">

            <div className="flex-1 max-w-[680px]">
              <form onSubmit={submitSearch} role="search">
                <SearchInput
                  value={searchTerm}
                  onChange={(value) => {
                    setSearchTerm(value);
                    setLiveSearchActive(true);
                  }}
                  placeholder="Cari produk, brand, tenant..."
                  className="[&_input]:h-9 [&_input]:py-1.5"
                  aria-label="Cari produk, brand, atau toko"
                />
              </form>
            </div>

            <Link
              href="/profile/data-diri/alamat-pengiriman?mode=manage"
              title={shippingAddress
                ? [shippingAddress.address_line, shippingAddress.rt_rw, shippingAddress.village, shippingAddress.district, shippingAddress.city, shippingAddress.province, shippingAddress.postal_code]
                    .filter(Boolean)
                    .join(", ")
                : undefined}
              className="w-[200px] flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300 hover:text-emerald-600 transition truncate"
            >
              <MapPin size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">
                {shippingAddress
                  ? [shippingAddress.address_line, shippingAddress.village, shippingAddress.city]
                      .filter(Boolean)
                      .join(", ") || "Alamat pengiriman"
                  : isLoggedIn
                    ? "Tambah alamat pengiriman"
                    : "Alamat pengiriman"}
              </span>
            </Link>

          </div>
        </div>
      </div>

      <style jsx>{`
        .marquee-wrapper { overflow: hidden; white-space: nowrap; }
        .marquee-track {
          display: inline-flex;
          gap: 1.5rem;
          animation: scrollMarquee 22s linear infinite;
        }
        .marquee-track span {
          font-size: 0.9rem;
          font-weight: 600;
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
