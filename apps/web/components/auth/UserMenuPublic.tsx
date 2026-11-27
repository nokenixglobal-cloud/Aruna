//===================================================
// apps/web/components/auth/UserMenuPublic.tsx
//===================================================

"use client";

import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Store,
  User,
  IdCard,
  CreditCard,
  Shield,
  Bell,
  ClipboardList,
  LogOut,
} from "lucide-react";

import {
  useCurrentUser,
} from "@/hooks/auth/useCurrentUser";

import {
  hasRoleInScope,
  hasScope,
  clearUserToken,
} from "@/lib/auth/login";
import { getIdentityRedirect } from "@/lib/auth/identity-readiness";

interface UserMenuPublicProps {
  canOpenCompanyDashboard?: boolean;
}

export default function UserMenuPublic({
  canOpenCompanyDashboard = false,
}: UserMenuPublicProps) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    user,
    isLoggedIn,
    loading,
    fetchUser,
    logout,
  } = useCurrentUser();

  const [open, setOpen] =
    useState(false);
  const [failedAvatarSrc, setFailedAvatarSrc] =
    useState<string | null>(null);

  const menuRef =
    useRef<HTMLDivElement>(null);

  // =====================================================
  // REFRESH USER SAAT PATH BERUBAH
  // =====================================================

  useEffect(() => {
    fetchUser();
  }, [
    pathname,
    fetchUser,
  ]);

  // =====================================================
  // TUTUP MENU SAAT KLIK DI LUAR
  // =====================================================

  useEffect(() => {
    const handleClickOutside = (
      event: MouseEvent,
    ) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(
          event.target as Node,
        )
      ) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener(
        "mousedown",
        handleClickOutside,
      );
    }

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
    };
  }, [open]);

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    setOpen(false);

    try {
      await logout();
    } finally {
      clearUserToken();

      router.replace("/");

      router.refresh();
    }
  };

  // =====================================================
  // KELOLA TOKO / DASHBOARD
  //
  // Routing berdasarkan SCOPE.
  //
  // system  -> /admin
  // company -> /dashboard
  // tenant  -> /dashboard
  // public  -> /products
  // =====================================================

  const navigateWithIdentityCheck = async (destination: string) => {
    setOpen(false);
    try {
      const identityRedirect = await getIdentityRedirect(destination);
      router.push(identityRedirect || destination);
    } catch {
      router.push(`/profile/data-diri?returnTo=${encodeURIComponent(destination)}`);
    }
  };

  const handleKelolaToko = () => {
    if (!user) {
      return;
    }

    if (
      hasScope(
        user,
        "system",
      )
    ) {
      router.push("/admin");
      return;
    }

    if (
      hasScope(
        user,
        "company",
      )
    ) {
      void navigateWithIdentityCheck("/dashboard");
      return;
    }

    if (hasScope(user, "tenant")) {
      setOpen(false);
      router.push(`/dashboard/${user.contextUuid}`);
      return;
    }

    router.push("/products");
  };

  // =====================================================
  // PROFILE NAVIGATION
  // =====================================================
  const searchParams = useSearchParams();
  const existingReturnTo = searchParams.get("returnTo");
  
  const navigate = (path: string) => {
    setOpen(false);

    if (path.startsWith("/profile")) {
      const returnTo = pathname.startsWith("/dashboard")
        ? pathname
        : pathname.startsWith("/products")
          ? pathname
          : "/products";

      router.push(
        `${path}?returnTo=${encodeURIComponent(returnTo)}`
      );
      return;
    }

    router.push(path);
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (
    loading &&
    !user
  ) {
    return null;
  }

  // =====================================================
  // BELUM LOGIN
  // =====================================================

  if (
    !isLoggedIn ||
    !user
  ) {
    return (
      <button
        type="button"
        onClick={() =>
          router.push("/login")
        }
        className="
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface)]
          px-4
          py-2
          text-sm
          font-semibold
          text-[var(--fg)]
          transition-all
          duration-200
          hover:border-[var(--brand-primary)]
          hover:bg-[var(--brand-primary-soft)]
          hover:text-[var(--brand-primary)]
        "
      >
        Masuk
      </button>
    );
  }

  // =====================================================
  // SCOPE STATE
  // =====================================================

  const isSystemUser =
    hasScope(
      user,
      "system",
    );

  const isCompanyUser =
    hasScope(
      user,
      "company",
    );

  const isTenantUser =
    hasScope(
      user,
      "tenant",
    );

  const isPublicUser =
    hasScope(
      user,
      "public",
    );

  /*
   * Business user sekarang ditentukan
   * dari scope, bukan nama role.
   *
   * company:
   *   OWNER
   *   SEKRETARIS
   *   MANAGER
   *   CUSTOM ROLE
   *
   * tenant:
   *   SELLER
   *   role tenant lainnya
   */
  const isBusinessUser =
    isCompanyUser ||
    isTenantUser;
  const isCompanyStaff = hasRoleInScope(user, "staff", "company");
  const isEmployeeDashboard = pathname.startsWith("/dashboard/employee");
  const canShowCompanyDashboard = isCompanyStaff
    ? isEmployeeDashboard && canOpenCompanyDashboard
    : isCompanyUser && !pathname.startsWith("/dashboard");

  // =====================================================
  // AVATAR
  // =====================================================

  const apiUrl =
    process.env
      .NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const apiOrigin =
    apiUrl.replace(
      /\/api\/?$/,
      "",
    );

  const avatarSrc =
    user.avatar_url
      ? `${apiOrigin}${user.avatar_url}`
      : null;
  const displayName =
    user.nama?.trim() ||
    user.email?.split("@")[0] ||
    "Pengguna";
  const userInitials =
    displayName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "U";
  const showAvatar = Boolean(
    avatarSrc && failedAvatarSrc !== avatarSrc,
  );

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className="relative"
      ref={menuRef}
    >
      {/* =================================================
          AVATAR
      ================================================= */}

      <button
        type="button"
        onClick={() => {
          fetchUser();

          setOpen(
            (value) =>
              !value,
          );
        }}
        className="
          h-9
          w-9
          overflow-hidden
          rounded-full
          border
          border-[var(--border-soft)]
          bg-[var(--surface)]
          shadow-sm
          transition-all
          duration-200
          hover:border-[var(--brand-primary)]
          hover:ring-2
          hover:ring-[var(--brand-primary-soft)]
        "
        aria-label="User menu"
        aria-expanded={open}
      >
        {showAvatar ? (
          <img
            key={avatarSrc}
            src={avatarSrc ?? undefined}
            alt={`Foto profil ${displayName}`}
            className="
              h-full
              w-full
              object-cover
            "
            onError={() => setFailedAvatarSrc(avatarSrc)}
          />
        ) : (
          <div
            className="
              flex
              h-full
              w-full
              items-center
              justify-center
              bg-[var(--primary)]
              text-sm
              font-bold
              text-[var(--primary-foreground)]
              transition-colors
              duration-300
            "
          >
            {userInitials}
          </div>
        )}
      </button>

      {/* =================================================
          POPUP
      ================================================= */}

      {open && (
        <div
          className="
            absolute
            right-0
            z-50
            mt-2
            w-72
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            text-[var(--fg)]
            shadow-2xl
            backdrop-blur-xl
          "
        >
          {/* ACCOUNT IDENTITY */}
          <div className="border-b border-[var(--border-soft)] bg-gradient-to-br from-[var(--brand-primary-soft)] via-[var(--surface)] to-[var(--card)] p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] text-sm font-bold text-[var(--brand-primary)] shadow-sm">
                {showAvatar ? (
                  <img
                    key={avatarSrc}
                    src={avatarSrc ?? undefined}
                    alt={`Foto profil ${displayName}`}
                    className="h-full w-full object-cover"
                    onError={() => setFailedAvatarSrc(avatarSrc)}
                  />
                ) : userInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold tracking-tight text-[var(--fg)]" title={displayName}>
                  {displayName}
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--text-soft)]" title={user.email}>
                  {user.email}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[10px] font-medium text-[var(--text-soft)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)]" />
              Akun aktif
            </div>
          </div>

          {/* =================================================
              PROFILE
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate(
                "/profile",
              )
            }
            className="
              flex
              w-full
              items-center
              gap-3
              px-4
              py-3
              text-left
              text-sm
              text-[var(--fg)]
              transition-colors
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            "
          >
            <User
              size={16}
              className="shrink-0"
            />

            Akun Saya
          </button>

          {/* =================================================
              MARKETPLACE ORDERS
          ================================================= */}

          <button
            type="button"
            onClick={() => navigate("/profile/orders")}
            className="
              flex
              w-full
              items-center
              gap-3
              px-4
              py-3
              text-left
              text-sm
              text-[var(--fg)]
              transition-colors
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            "
          >
            <ClipboardList
              size={16}
              className="shrink-0"
            />

            Pesanan Saya
          </button>

          {/* =================================================
              DATA DIRI
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate(
                "/profile/data-diri",
              )
            }
            className="
              flex
              w-full
              items-center
              gap-3
              px-4
              py-3
              text-left
              text-sm
              text-[var(--fg)]
              transition-colors
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            "
          >
            <IdCard
              size={16}
              className="shrink-0"
            />

            Data Diri
          </button>

          {/* =================================================
              METODE PEMBAYARAN
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate(
                "/profile/payments",
              )
            }
            className="
              flex
              w-full
              items-center
              gap-3
              px-4
              py-3
              text-left
              text-sm
              text-[var(--fg)]
              transition-colors
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            "
          >
            <CreditCard
              size={16}
              className="shrink-0"
            />

            Metode Pembayaran
          </button>

          {/* =================================================
              KEAMANAN
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate(
                "/profile/keamanan",
              )
            }
            className="
              flex
              w-full
              items-center
              gap-3
              px-4
              py-3
              text-left
              text-sm
              text-[var(--fg)]
              transition-colors
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            "
          >
            <Shield
              size={16}
              className="shrink-0"
            />

            Keamanan Akun
          </button>

          {/* =================================================
              PREFERENSI
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate(
                "/profile/preferensi",
              )
            }
            className="
              flex
              w-full
              items-center
              gap-3
              px-4
              py-3
              text-left
              text-sm
              text-[var(--fg)]
              transition-colors
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            "
          >
            <Bell
              size={16}
              className="shrink-0"
            />

            Preferensi Aplikasi
          </button>

          {/* =================================================
              DASHBOARD COMPANY
              
              Semua company role:
              OWNER
              SEKRETARIS
              MANAGER
              CUSTOM ROLE
              
              tidak lagi hardcode berdasarkan
              nama role.
          ================================================= */}

          {canShowCompanyDashboard && (
              <button
                type="button"
                onClick={() => {
                  void navigateWithIdentityCheck("/dashboard");
                }}
                className="
                  flex
                  w-full
                  items-center
                  gap-3
                  px-4
                  py-3
                  text-left
                  text-sm
                  text-[var(--fg)]
                  transition-colors
                  hover:bg-[var(--brand-primary-soft)]
                  hover:text-[var(--brand-primary)]
                "
              >
                <Store
                  size={16}
                  className="shrink-0"
                />

                Dashboard Perusahaan
              </button>
            )}

          {isCompanyStaff &&
            !isEmployeeDashboard && (
              <button
                type="button"
                onClick={() => {
                  void navigateWithIdentityCheck("/dashboard/employee");
                }}
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-[var(--fg)] transition-colors hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary)]"
              >
                <User size={16} className="shrink-0" />
                Dashboard Employee
              </button>
            )}

          {/* =================================================
              TENANT
              
              Semua user scope tenant.
          ================================================= */}

          {isTenantUser &&
            !pathname.startsWith(
              "/dashboard",
            ) && (
              <button
                type="button"
                onClick={() => {
                  if (user.tenant_id) {
                    router.push(`/dashboard/${user.tenant_id}`);
                  }
                }}
                className="
                  flex
                  w-full
                  items-center
                  gap-3
                  px-4
                  py-3
                  text-left
                  text-sm
                  text-[var(--fg)]
                  transition-colors
                  hover:bg-[var(--brand-primary-soft)]
                  hover:text-[var(--brand-primary)]
                "
              >
                <Store
                  size={16}
                  className="shrink-0"
                />

                Kelola Toko
              </button>
            )}

          {/* =================================================
              SYSTEM
              
              Jangan tampilkan "Buka Toko".
          ================================================= */}

          {isSystemUser &&
            !pathname.startsWith(
              "/admin",
            ) && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);

                  router.push(
                    "/admin",
                  );
                }}
                className="
                  flex
                  w-full
                  items-center
                  gap-3
                  px-4
                  py-3
                  text-left
                  text-sm
                  text-[var(--fg)]
                  transition-colors
                  hover:bg-[var(--brand-primary-soft)]
                  hover:text-[var(--brand-primary)]
                "
              >
                <Store
                  size={16}
                  className="shrink-0"
                />

                System Dashboard
              </button>
            )}

          {/* =================================================
              PUBLIC / BUYER
              
              Hanya user public yang mendapatkan
              opsi Buka Toko.
          ================================================= */}

          {isPublicUser &&
            !isBusinessUser &&
            !isSystemUser && (
              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/tenant/open",
                  )
                }
                className="
                  flex
                  w-full
                  items-center
                  gap-3
                  px-4
                  py-3
                  text-left
                  text-sm
                  font-medium
                  text-[var(--brand-primary)]
                  transition-colors
                  hover:bg-[var(--brand-primary-soft)]
                "
              >
                <Store
                  size={16}
                  className="shrink-0"
                />

                Buka Toko
              </button>
            )}

          {/* =================================================
              MARKETPLACE
              
              Company dan tenant tetap bisa kembali
              ke marketplace.
          ================================================= */}

          {isBusinessUser &&
            !pathname.startsWith(
              "/products",
            ) && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);

                  router.push(
                    "/products",
                  );
                }}
                className="
                  flex
                  w-full
                  items-center
                  gap-3
                  px-4
                  py-3
                  text-left
                  text-sm
                  text-[var(--fg)]
                  transition-colors
                  hover:bg-[var(--brand-primary-soft)]
                  hover:text-[var(--brand-primary)]
                "
              >
                <span
                  className="
                    flex
                    h-4
                    w-4
                    items-center
                    justify-center
                    text-sm
                  "
                >
                  🛒
                </span>

                Ke Marketplace
              </button>
            )}

          {/* =================================================
              DIVIDER
          ================================================= */}

          <div
            className="
              my-1
              border-t
              border-[var(--border-soft)]
            "
          />

          {/* =================================================
              LOGOUT
          ================================================= */}

          <button
            type="button"
            onClick={handleLogout}
            className="
              flex
              w-full
              items-center
              gap-3
              px-4
              py-3
              text-left
              text-sm
              font-medium
              text-[var(--danger)]
              transition-colors
              hover:bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]
              hover:text-[var(--danger)]
            "
          >
            <LogOut
              size={16}
              className="shrink-0"
            />

            Logout
          </button>
        </div>
      )}
    </div>
  );
}
