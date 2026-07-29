//==================================================
// D:\aruna\apps\web\app\(public)\profile\layout.tsx
//==================================================

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { User, IdCard, MapPin, Shield, Bell, ClipboardList } from "lucide-react";
import UploadField from "@/components/ui/forms/UploadField";

type ProfileMini = {
  full_name?: string;
  email?: string;
  phone?: string;
  avatar_url?: string | null;
};

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<ProfileMini>({});

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/user/profile", { credentials: "include" });
      const data = await res.json();
      setProfile(data.profile || data || {});
    })();
  }, []);

  const menus = [
    { name: "Akun Saya", href: "/profile", icon: User },
    { name: "Data Diri", href: "/profile/data-diri", icon: IdCard },
    { name: "Alamat & Pembayaran", href: "/profile/alamat-pembayaran", icon: MapPin },
    { name: "RFQ Saya", href: "/profile/rfq", icon: ClipboardList },
    { name: "Keamanan Akun", href: "/profile/keamanan", icon: Shield },
    { name: "Preferensi Aplikasi", href: "/profile/preferensi", icon: Bell },
  ];

  const avatarSrc = profile.avatar_url
    ? `http://aruna.test:4000${profile.avatar_url}`
    : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">

      {/* ================= HEADER ================= */}
      <section className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        <div className="max-w-[1536px] mx-auto px-8 py-6 flex items-center gap-5">

          {/* AVATAR KOTAK */}
          <div className="w-16 h-16 relative shrink-0">

            <div className="w-full h-full rounded-xl overflow-hidden border shadow bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
              {avatarSrc ? (
                <img src={avatarSrc} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-bold bg-emerald-500 w-full h-full flex items-center justify-center">
                  {profile.full_name?.[0] || "U"}
                </span>
              )}
            </div>

            <div className="absolute inset-0 opacity-0 cursor-pointer">
              <UploadField
                value={avatarSrc ?? undefined}
                uploadPath="/user/profile/avatar"
                fieldName="avatar"
                accept="image/*"
                onUploaded={(url) =>
                  setProfile((p) => ({
                    ...p,
                    avatar_url: url,
                  }))
                }
              />
            </div>
          </div>

          {/* IDENTITAS */}
          <div className="leading-tight">
            <h1 className="text-xl font-bold text-neutral-900 dark:text-white">
              {profile.full_name || "Akun Saya"}
            </h1>

            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              {profile.full_name || "—"} • {profile.phone || "—"} • {profile.email || "—"}
            </p>
          </div>

        </div>
      </section>

      {/* ================= BODY ================= */}
      <section className="max-w-[1536px] mx-auto px-8 py-8 flex gap-8">

        {/* SIDEBAR */}
        <aside className="w-64 shrink-0 -mt-4">
          <div className="bg-white dark:bg-neutral-900 border dark:border-neutral-800 rounded-2xl p-2 shadow-sm">
            {menus.map((menu) => {
              const Icon = menu.icon;
              const isActive =
                pathname === menu.href ||
                (menu.href !== "/profile" && pathname.startsWith(menu.href));

              return (
                <Link
                  key={menu.href}
                  href={menu.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition
                    ${isActive
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30"
                      : "text-neutral-600 dark:text-neutral-400 hover:bg-gray-100 dark:hover:bg-neutral-800"}
                  `}
                >
                  <Icon size={18} />
                  {menu.name}
                </Link>
              );
            })}
          </div>
        </aside>

        {/* CONTENT */}
        <main className="flex-1 space-y-6">
          {children}
        </main>

      </section>
    </div>
  );
}
