//================================
// apps/web/app/profile/layout.tsx
//================================

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Camera,
  ChevronRight,
  CreditCard,
  IdCard,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from "lucide-react";

import QuickAction from "@/components/ui/buttons/QuickAction";
import PageHeader from "@/components/ui/common/PageHeader";
import UploadField from "@/components/ui/forms/UploadField";
import IdentityProgressStepper from "./data-diri/components/IdentityProgressStepper";

interface ProfileMini {
  full_name?: string;
  email?: string;
  phone?: string;
  avatar_url?: string | null;
  nik?: string | null;
  tanggal_lahir?: string | null;
  birth_date?: string | null;
  address?: string | null;
  alamat_rumah?: string | null;
}

const PROFILE_MENUS = [
  {
    name: "Akun Saya",
    description: "Ringkasan akun",
    href: "/profile",
    icon: UserRound,
  },
  {
    name: "Data Diri",
    description: "Informasi pribadi",
    href: "/profile/data-diri",
    icon: IdCard,
  },
  {
    name: "Metode Pembayaran",
    description: "Kelola pilihan pembayaran",
    href: "/profile/payments",
    icon: CreditCard,
  },
  {
    name: "Keamanan Akun",
    description: "Privasi dan keamanan",
    href: "/profile/keamanan",
    icon: ShieldCheck,
  },
  {
    name: "Preferensi Aplikasi",
    description: "Atur pengalaman aplikasi",
    href: "/profile/preferensi",
    icon: SlidersHorizontal,
  },
];

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo");
  const handleBack = () => {
    if (returnTo && (
      returnTo.startsWith("/dashboard") ||
      returnTo.startsWith("/products")
    )) {
      router.push(returnTo);
      return;
    }
    router.push("/products");
  };

  const [profile, setProfile] = useState<ProfileMini>({});
  const [profileLoading, setProfileLoading] = useState(true);
  const [failedAvatarSrc, setFailedAvatarSrc] = useState<string | null>(null);
  const [shippingAddressComplete, setShippingAddressComplete] = useState(false);
  const identityFlowPages = [
    "/profile/data-diri",
    "/profile/data-diri/biodata-pribadi",
    "/profile/data-diri/alamat-pengiriman",
    "/profile/data-diri/selesai",
  ];
  const isAddressBookManagement =
    pathname === "/profile/data-diri/alamat-pengiriman" &&
    searchParams.get("mode") === "manage";
  const isIdentityFlowPage =
    identityFlowPages.includes(pathname) && !isAddressBookManagement;

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch("/api/user/profile", {
          credentials: "include",
          signal: controller.signal,
        });

        if (!response.ok) return;

        const data = await response.json();

        if (!controller.signal.aborted) {
          setProfile(data.profile || data || {});
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          console.error("Gagal memuat profil:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setProfileLoading(false);
        }
      }
    }

    void loadProfile();

    return () => controller.abort();
  }, [pathname]);

  useEffect(() => {
    if (!isIdentityFlowPage) {
      setShippingAddressComplete(false);
      return;
    }
    const controller = new AbortController();
    fetch("/api/user/addresses", { credentials: "include", cache: "no-store", signal: controller.signal })
      .then(async (response) => response.ok ? response.json() : [])
      .then((payload) => {
        const rows = Array.isArray(payload) ? payload : payload?.data ?? [];
        if (!controller.signal.aborted) setShippingAddressComplete(rows.some((address: any) => address?.is_primary && address?.address_line));
      })
      .catch((error) => {
        if (error instanceof Error && error.name !== "AbortError") setShippingAddressComplete(false);
      });
    return () => controller.abort();
  }, [isIdentityFlowPage, pathname]);

  const identityProfileComplete = Boolean(
    profile.full_name?.trim() &&
    (profile.phone || "").replace(/\D/g, "").length >= 6 &&
    /^\d{16}$/.test(String(profile.nik || "").replace(/\D/g, "")) &&
    (profile.tanggal_lahir || profile.birth_date) &&
    String(profile.address || profile.alamat_rumah || "").trim(),
  );

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const apiOrigin = apiUrl.replace(/\/api\/?$/, "");

  const avatarSrc = profile.avatar_url
    ? /^https?:\/\//i.test(profile.avatar_url)
      ? profile.avatar_url
      : `${apiOrigin.replace(/\/$/, "")}${
          profile.avatar_url.startsWith("/")
            ? profile.avatar_url
            : `/${profile.avatar_url}`
        }`
    : null;

  const profileDisplayName =
    profile.full_name?.trim() ||
    profile.email?.split("@")[0] ||
    "Pengguna";

  const initials =
    profileDisplayName
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";
  const showAvatar = Boolean(
    avatarSrc && failedAvatarSrc !== avatarSrc,
  );

  const profileAvatar = (
    <div className="group relative h-[68px] w-[68px] shrink-0 rounded-[22px] border border-[var(--border-soft)] bg-[var(--card)] p-1 shadow-sm sm:h-[76px] sm:w-[76px]">
      <div className="relative h-full w-full overflow-hidden rounded-[17px] bg-[var(--brand-primary-soft)]">
        {showAvatar ? (
          <img
            key={avatarSrc}
            src={avatarSrc ?? undefined}
            alt={`Foto profil ${profileDisplayName}`}
            className="h-full w-full object-cover"
            onError={() => setFailedAvatarSrc(avatarSrc)}
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-xl font-bold tracking-tight text-[var(--brand-primary)]">
            {initials}
          </span>
        )}

        <div className="pointer-events-none absolute inset-0 flex items-end justify-end p-1.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/20 bg-black/55 text-white shadow-sm backdrop-blur-sm transition-transform group-hover:scale-105">
            <Camera size={12} aria-hidden="true" />
          </span>
        </div>

        <div className="absolute inset-0 cursor-pointer opacity-0">
          <UploadField
            value={avatarSrc ?? undefined}
            uploadPath="/api/user/profile/avatar"
            fieldName="avatar"
            accept="image/*"
            maxSizeMB={2}
            onUploaded={(url) =>
              setProfile((current) => ({
                ...current,
                avatar_url: url,
              }))
            }
          />
        </div>
      </div>
    </div>
  );

  const profileSubtitle = [
    profile.full_name,
    profile.email,
    profile.phone,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--surface-soft)] text-[var(--fg)]">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-[var(--brand-primary-soft)]/50 via-[var(--surface-soft)]/30 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-[1536px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
        {/* Shared profile header */}
        <PageHeader
          title="Akun Saya"
          subtitle={
            profileSubtitle ||
            "Kelola informasi akun, keamanan, dan preferensi aplikasi Anda."
          }
          icon={profileAvatar}
          badge="PENGATURAN AKUN"
          gradient
          actions={
            <QuickAction
              label="Kembali"
              icon={ArrowLeft}
              variant="secondary"
              size="sm"
              onClick={handleBack}
            />
          }
          className="mb-6 sm:mb-8"
        />

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-7 xl:grid-cols-[300px_minmax(0,1fr)]">
          {/* Profile navigation */}
          <aside className="min-w-0 lg:sticky lg:top-6">
            <nav
              aria-label="Navigasi profil"
              className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] shadow-sm shadow-black/[0.03]"
            >
              <div className="border-b border-[var(--border-soft)] px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                    <UserRound size={19} aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[var(--fg)]">
                      Pengaturan Profil
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Kelola akun Anda
                    </p>
                  </div>

                  <Sparkles
                    size={16}
                    className="shrink-0 text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-1 lg:gap-1.5 lg:p-2.5">
                {PROFILE_MENUS.map((menu) => {
                  const Icon = menu.icon;

                  const isActive =
                    pathname === menu.href ||
                    (menu.href !== "/profile" &&
                      pathname.startsWith(`${menu.href}/`));

                  return (
                    <Link
                      key={menu.href}
                      href={
                        returnTo
                          ? `${menu.href}?returnTo=${encodeURIComponent(returnTo)}`
                          : menu.href
                      }
                      aria-current={isActive ? "page" : undefined}
                      className={[
                        "group relative flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-3 transition-all duration-200",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2",
                        isActive
                          ? "border-[var(--brand-primary)]/15 bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] shadow-sm"
                          : "border-transparent text-[var(--text-soft)] hover:border-[var(--border-soft)] hover:bg-[var(--surface-soft)] hover:text-[var(--fg)]",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors",
                          isActive
                            ? "bg-[var(--card)] text-[var(--brand-primary)] shadow-sm"
                            : "bg-[var(--surface-soft)] text-[var(--text-muted)] group-hover:text-[var(--brand-primary)]",
                        ].join(" ")}
                      >
                        <Icon size={17} aria-hidden="true" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold sm:text-sm">
                          {menu.name}
                        </span>

                        <span
                          className={[
                            "mt-0.5 hidden truncate text-[11px] sm:block lg:text-xs",
                            isActive
                              ? "text-[var(--brand-primary)]/80"
                              : "text-[var(--text-muted)]",
                          ].join(" ")}
                        >
                          {menu.description}
                        </span>
                      </span>

                      <ChevronRight
                        size={15}
                        aria-hidden="true"
                        className={[
                          "hidden shrink-0 transition-transform lg:block",
                          isActive
                            ? "translate-x-0 text-[var(--brand-primary)]"
                            : "-translate-x-1 text-[var(--text-muted)] opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                        ].join(" ")}
                      />
                    </Link>
                  );
                })}
              </div>

              {/* Account status */}
              <div className="border-t border-[var(--border-soft)] p-3 sm:p-4">
                <div className="flex items-start gap-3 rounded-xl bg-[var(--surface-soft)] p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                    <ShieldCheck size={17} aria-hidden="true" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--fg)]">
                      Keamanan akun
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                      Jaga informasi pribadi Anda tetap aman.
                    </p>

                    <Link
                      href={
                        returnTo
                          ? `/profile/keamanan?returnTo=${encodeURIComponent(returnTo)}`
                          : "/profile/keamanan"
                      }
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] transition-opacity hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                    >
                      Periksa keamanan
                      <ChevronRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </nav>

            <p className="mt-3 hidden px-1 text-[11px] leading-relaxed text-[var(--text-muted)] lg:block">
              {profileLoading
                ? "Memuat informasi akun..."
                : profile.full_name
                  ? `Masuk sebagai ${profile.full_name}`
                  : "Informasi akun Anda dapat dikelola melalui menu ini."}
            </p>
          </aside>

          {/* Current profile page */}
          <main
            id="profile-content"
            className="min-w-0"
          >
            {isIdentityFlowPage && (
              <div className="mb-5">
                <IdentityProgressStepper
                  activeStep={pathname === "/profile/data-diri" ? "summary" : pathname === "/profile/data-diri/biodata-pribadi" ? "biodata" : pathname === "/profile/data-diri/alamat-pengiriman" ? "address" : "complete"}
                  profileComplete={identityProfileComplete}
                  shippingAddressComplete={shippingAddressComplete}
                  nextPath={searchParams.get("next") || "/profile/data-diri/selesai"}
                />
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
