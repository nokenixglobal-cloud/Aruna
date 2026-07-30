//===============================================
// apps\web\app\(public)\profile\exist\layout.tsx
//===============================================

"use client";

import PageHeader from "@/components/ui/common/PageHeader";
import Script from "next/script";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ProfileCloseButton from "@/components/public/profile/ProfileCloseButton";

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const tabs = [
    { name: "Biodata Pribadi", href: "/profile" },
    { name: "Alamat Pengiriman", href: "/profile/addresses" },
    { name: "Pembayaran", href: "/profile/payments" },
    { name: "Notifikasi", href: "/profile/notifications" },
    { name: "Keamanan Akun", href: "/profile/security" },
    { name: "Verifikasi Akun", href: "/profile/verification" }, 
    { name: "Tampilan & Sistem", href: "/profile/preferences" },   
    { name: "Perangkat Aktif", href: "/profile/sessions" },       
    { name: "Data & Visibilitas Akun", href: "/profile/privacy" },   
    { name: "Zona Berbahaya", href: "/profile/danger-zone" },   
  ];

  return (
    <>
      <Script
        src="https://maps.googleapis.com/maps/api/js?key=AIzaSyXXXXXX_API_KEY_ASLI_XXXXXX&libraries=places&callback=initGoogleMaps"
        strategy="afterInteractive"
      />

      <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">

        {/* ================= HEADER ================= */}
        <section className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="max-w-[1536px] mx-auto px-8 py-6 relative">

            <div className="absolute right-8 top-1/2 -translate-y-1/2">
              <ProfileCloseButton />
            </div>

            <PageHeader
              title="Akun Saya"
              subtitle="Kelola informasi akun, preferensi, dan keamanan"
            />
          </div>
        </section>

        {/* ================= TAB BAR ================= */}
        <section className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="max-w-[1536px] mx-auto px-8">

            <nav className="flex items-center gap-10 h-10 text-sm font-semibold px-4">

              {tabs.map((tab) => {
                const isActive =
                  pathname === tab.href ||
                  (tab.href !== "/profile" && pathname.startsWith(tab.href));

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`
                      relative flex items-center h-full transition-all duration-200
                      ${isActive
                        ? "text-green-500"
                        : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"}
                    `}
                  >
                    {tab.name}

                    {/* Underline indicator */}
                    <span
                      className={`
                        absolute bottom-0 left-0 h-[2px] w-full rounded-full transition-all duration-300
                        ${isActive ? "bg-green-500" : "bg-transparent"}
                      `}
                    />
                  </Link>
                );
              })}

            </nav>
          </div>
        </section>

        {/* ================= MAIN CONTENT ================= */}
        <section>
          <div className="max-w-[1536px] mx-auto px-8 pt-2 pb-12 space-y-8">
            {children}
          </div>
        </section>

      </div>
    </>
  );
}
