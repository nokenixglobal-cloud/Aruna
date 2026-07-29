//============================================================
// D:\aruna\apps\web\components\public\auth\UserMenuPublic.tsx
//============================================================

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Store, User, IdCard, MapPin, Shield, Bell, LogOut } from "lucide-react";

type UserData = {
  id: string;
  email: string;
  avatar_url?: string | null;

  roles?: {
    name: string;
    level?: string;
    scope?: string;
  }[];

  tenant_id?: string | null;

  status_setup?: boolean;
  has_paid?: boolean;
  is_approved?: boolean;
};

export default function UserMenuPublic() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const hasRole = (role: string) =>
    user?.roles?.some(r => r.name?.toLowerCase() === role.toLowerCase());
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

// =================================================
// AMBIL DATA USER
// =================================================
const fetchUser = async () => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/user/me`,
      { credentials: "include" }
    );

    if (!res.ok) {
      setIsLoggedIn(false);
      setUser(null);
      return;
    }

    const data = await res.json();

    if (data?.user?.id) {
      const u = data.user;
      setIsLoggedIn(true);
      setUser(u);

    } else {
      setIsLoggedIn(false);
      setUser(null);
    }
  } catch {
    setIsLoggedIn(false);
    setUser(null);
  }
};

  // =================================================
  // FETCH SEKALI SAAT MOUNT
  // =================================================
  useEffect(() => {
    fetchUser();
  }, [pathname]);

  // =================================================
  // TUTUP POPUP JIKA KLIK DI LUAR
  // =================================================
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // =================================================
  // LOGOUT
  // =================================================
  const logout = async () => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/user/logout`, {
      method: "POST",
      credentials: "include",
    });
    window.location.href = "/";
  };

  // =================================================
  // REDIRECT CERDAS KE DASHBOARD (FINAL FLOW)
  // =================================================
const handleKelolaToko = () => {
  if (!user) return;

  const roles = user.roles || [];
  const hasRole = (role: string) =>
    user?.roles?.some(r => r.name?.toLowerCase() === role.toLowerCase());

  // 🔥 PRIORITAS: EMPLOYEE → Dashboard Perusahaan
  if (hasRole("EMPLOYEE")) {
    return (window.location.href = "/dashboard");
  }

  // SELLER → dashboard standar
  if (hasRole("SELLER")) {
    return (window.location.href = "/dashboard");
  }

  // OWNER → MULTI GATE
  if (hasRole("OWNER")) {
    if (!user.status_setup) {
      return (window.location.href = "/setup-awal/step1-company");
    }

    if (user.has_paid !== true) {
      return (window.location.href =
        "/setup-awal/step4-payment/method");
    }

    if (user.is_approved !== true) {
      return (window.location.href =
        "/setup-awal/waiting-approval");
    }

    return (window.location.href = "/dashboard");
  }

  // BUYER → marketplace
  if (hasRole("BUYER")) {
    return (window.location.href = "/products");
  }

  // fallback aman
  return (window.location.href = "/products");
};

  // =================================================
  // JIKA BELUM LOGIN
  // =================================================
  if (!isLoggedIn) {
    return (
      <a
        href="/login"
        className="px-4 py-2 text-sm font-semibold border rounded-xl hover:bg-gray-50 dark:hover:bg-neutral-800"
      >
        Masuk
      </a>
    );
  }

  // =================================================
  // JIKA LOGIN → AVATAR + MENU
  // =================================================
  const avatarSrc =
    user?.avatar_url
      ? `http://aruna.test:4000${user.avatar_url}`
      : null;

  const isBusinessUser =
    hasRole("SELLER") ||
    hasRole("OWNER") ||
    hasRole("EMPLOYEE");

  return (
    <div className="relative" ref={menuRef}>
      {/* ================= AVATAR BUTTON ================= */}
      <button
        onClick={() => {
          fetchUser(); // refresh user (penting)
          setOpen((v) => !v);
        }}
        className="w-9 h-9 rounded-full overflow-hidden shadow bg-transparent border-white/30"
        aria-label="User menu"
      >
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt="User Avatar"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-sm font-bold">
            {user?.email?.[0]?.toUpperCase() || "U"}
          </div>
        )}
      </button>

      {/* ================= POPUP MENU ================= */}
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl shadow-xl bg-white dark:bg-neutral-900 border dark:border-neutral-800 z-50">
          {/* ===== PROFILE ===== */}
          <button
            onClick={() => {
              setOpen(false);
              window.location.href = "/profile";
            }}
            className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
          >
            <User size={16} />
            Akun Saya
          </button>

          {/* DATA DIRI */}
          <button
            onClick={() => {
              setOpen(false);
              window.location.href = "/profile/data-diri";
            }}
            className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
          >
            <IdCard size={16} />
            Data Diri
          </button>

          {/* ALAMAT & PEMBAYARAN */}
          <button
            onClick={() => {
              setOpen(false);
              window.location.href = "/profile/alamat-pembayaran";
            }}
            className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
          >
            <MapPin size={16} />
            Alamat & Pembayaran
          </button>

          {/* KEAMANAN AKUN */}
          <button
            onClick={() => {
              setOpen(false);
              window.location.href = "/profile/keamanan";
            }}
            className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
          >
            <Shield size={16} />
            Keamanan Akun
          </button>

          {/* PREFERENSI APLIKASI */}
          <button
            onClick={() => {
              setOpen(false);
              window.location.href = "/profile/preferensi";
            }}
            className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
          >
            <Bell size={16} />
            Preferensi Aplikasi
          </button>
{/* DASHBOARD PERUSAHAAN (KHUSUS EMPLOYEE) */}
{hasRole("EMPLOYEE") && !pathname.startsWith("/dashboard") && (
  <button
    onClick={() => {
      setOpen(false);
      window.location.href = "/dashboard";
    }}
    className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
  >
    <Store size={16} />
    Dashboard Perusahaan
  </button>
)}
          {/* BISNIS */}
          {isBusinessUser && !pathname.startsWith("/dashboard") ? (
            <button
              onClick={() => {
                setOpen(false);
                handleKelolaToko();
              }}
              className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
            >
              <Store size={16} />
              Kelola Toko
            </button>
          ) : !isBusinessUser && (
            <button
              onClick={() => {
                setOpen(false);
                window.location.href = "/tenant/tenant-select";
              }}
              className="flex items-center gap-2 px-4 py-3 text-sm text-emerald-600 hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
            >
              <Store size={16} />
              Buka Toko
            </button>
          )}

          {/* KE MARKETPLACE */}
          {isBusinessUser && !pathname.startsWith("/products") && (
            <button
              onClick={() => {
                setOpen(false);
                window.location.href = "/products";
              }}
              className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
            >
              🛒 Ke Marketplace
            </button>
          )}

          <div className="border-t dark:border-neutral-800 my-1" />

          {/* LOGOUT */}
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-neutral-800 w-full text-left"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
