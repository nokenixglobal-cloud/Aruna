//=========================================================
// apps/web/app/admin/components/TopBar.tsx
//=========================================================

"use client";

import { useEffect, useState } from "react";

import {
  Menu,
} from "lucide-react";

import { motion } from "framer-motion";

import AdminUserMenu from "../components/AdminUserMenu";
import AdminNotifications from "../components/AdminNotifications";
import { useTheme } from "@/components/ui/theme";

// =====================================================
// TYPES
// =====================================================

interface TopBarProps {
  onToggleSidebar: () => void;
}

interface AdminIdentity {
  id?: string | number;
  nama?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  role?: string | null;
  roles?: Array<{
    name?: string | null;
    scope?: string | null;
  }>;
  isSuperAdmin?: boolean;
  admin_scope_level?: string | null;
  admin_province_id?: string | null;
  admin_kabupaten_id?: string | null;
  admin_region_label?: string | null;
}

interface SystemIdentity {
  name?: string | null;
  logo_url?: string | null;
}

// =====================================================
// CONSTANTS
// =====================================================

const DEFAULT_API =
  "http://localhost:4000/api";

// =====================================================
// COMPONENT
// =====================================================

export default function TopBar({
  onToggleSidebar,
}: TopBarProps) {
  // ===================================================
  // CURRENT USER
  // ===================================================

  const [user, setUser] = useState<AdminIdentity | null>(null);
  const [systemIdentity, setSystemIdentity] = useState<SystemIdentity | null>(null);

  // ===================================================
  // THEME
  // ===================================================

  const { mode, palette } = useTheme();

  const isDark = mode === "dark";

  // ===================================================
  // STATE
  // ===================================================

  // ===================================================
  // API
  // ===================================================

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    DEFAULT_API;

  // ===================================================
  // CURRENT USER
  // ===================================================

  useEffect(() => {
    let mounted = true;

    const loadAdminIdentity = async () => {
      try {
        const [adminResponse, companyResponse] = await Promise.all([
          fetch(`${apiUrl}/auth/user/system-me`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${apiUrl}/system/company`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);
        const [adminPayload, companyPayload] = await Promise.all([
          adminResponse.json().catch(() => null),
          companyResponse.json().catch(() => null),
        ]);

        const identity = adminResponse.ok && adminPayload?.user
          ? adminPayload.user as AdminIdentity
          : null;
        const company = companyResponse.ok
          ? (companyPayload?.data ?? companyPayload) as SystemIdentity | null
          : null;

        if (!mounted) return;
        setSystemIdentity(company);

        if (!identity) {
          setUser(null);
          return;
        }

        const scopeLevel = String(identity.admin_scope_level ?? "").trim().toUpperCase();
        const provinceId = String(identity.admin_province_id ?? "").trim();
        const kabupatenId = String(identity.admin_kabupaten_id ?? "").trim();
        let regionLabel = identity.isSuperAdmin || scopeLevel === "GLOBAL"
          ? identity.isSuperAdmin
            ? "Seluruh Indonesia"
            : "Pusat · Lintas Wilayah"
          : "Cakupan belum diatur";

        let provinceName = "";
        if (["PROVINCE", "PROVINSI"].includes(scopeLevel) && provinceId) {
          try {
            const response = await fetch(`${apiUrl}/wilayah/provinsi`, { cache: "no-store" });
            const rows = response.ok ? await response.json() : [];
            const province = Array.isArray(rows)
              ? rows.find((row: any) => String(row.id) === provinceId)
              : null;
            provinceName = String(province?.name ?? "");
            regionLabel = provinceName ? `Provinsi ${provinceName}` : "Provinsi";
          } catch {
            regionLabel = "Provinsi";
          }
        } else if (scopeLevel === "KABUPATEN" && kabupatenId) {
          try {
            const [provinceResponse, kabupatenResponse] = await Promise.all([
              provinceId ? fetch(`${apiUrl}/wilayah/provinsi`, { cache: "no-store" }) : Promise.resolve(null),
              fetch(`${apiUrl}/wilayah/kabupaten?provinsi_id=${encodeURIComponent(provinceId)}`, { cache: "no-store" }),
            ]);
            const [provinces, kabupatenRows] = await Promise.all([
              provinceResponse?.ok ? provinceResponse.json() : Promise.resolve([]),
              kabupatenResponse.ok ? kabupatenResponse.json() : Promise.resolve([]),
            ]);
            const province = Array.isArray(provinces)
              ? provinces.find((row: any) => String(row.id) === provinceId)
              : null;
            provinceName = String(province?.name ?? "");
            const rows = kabupatenRows;
            const kabupaten = Array.isArray(rows)
              ? rows.find((row: any) => String(row.id) === kabupatenId)
              : null;
            regionLabel = kabupaten?.name
              ? `${kabupaten.name}${provinceName ? ` · ${provinceName}` : ""}`
              : "Kabupaten/Kota";
          } catch {
            regionLabel = "Kabupaten/Kota";
          }
        }

        if (mounted) setUser({ ...identity, admin_region_label: regionLabel });
      } catch {
        if (mounted) {
          setUser(null);
          setSystemIdentity(null);
        }
      }
    };

    void loadAdminIdentity();
    return () => {
      mounted = false;
    };
  }, [apiUrl]);

  // ===================================================
  // COLORS
  // ===================================================

  const topBarBackground = `
    linear-gradient(
      135deg,
      ${palette.secondary} 0%,
      ${palette.primary} 50%,
      ${palette.accent} 100%
    )
  `;

  const ambientBackground = `
    radial-gradient(
      circle at 15% 50%,
      ${palette.accent}38,
      transparent 42%
    ),
    radial-gradient(
      circle at 85% 50%,
      ${palette.primary}30,
      transparent 45%
    )
  `;

  const glassBackground = isDark
    ? "rgba(255,255,255,0.055)"
    : "rgba(255,255,255,0.18)";

  const glassHoverBackground = isDark
    ? "rgba(255,255,255,0.10)"
    : "rgba(255,255,255,0.28)";

  const borderColor = isDark
    ? "rgba(255,255,255,0.10)"
    : "rgba(255,255,255,0.25)";

  const systemLogoUrl = systemIdentity?.logo_url
    ? /^https?:\/\//i.test(systemIdentity.logo_url)
      ? systemIdentity.logo_url
      : `${apiUrl.replace(/\/api\/?$/, "")}${systemIdentity.logo_url.startsWith("/") ? "" : "/"}${systemIdentity.logo_url}`
    : "/logo-app.png";
  const systemCompanyName = systemIdentity?.name?.trim() || "Aruna Business System";
  const adminName = user?.nama?.trim() || "Administrator";
  const activeSystemRole = user?.roles?.find(
    (role) => String(role.scope ?? "").trim().toLowerCase() === "system",
  )?.name;
  const roleLabel = user?.isSuperAdmin === true
    ? "SUPER ADMIN"
    : String(user?.role || activeSystemRole || "ADMIN")
      .replace(/[_-]+/g, " ")
      .toUpperCase();
  const scopePillLabel = `${roleLabel} · ${user?.admin_region_label || "Memuat cakupan"}`;

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <header
      className="
        sticky
        top-0
        z-[40]
        h-14
        select-none
        overflow-visible
        border-b
        text-white
        shadow-[0_8px_30px_rgba(0,0,0,0.22)]
      "
      style={{
        background:
          topBarBackground,
        borderColor,
      }}
    >
      {/* =================================================
          AMBIENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          overflow-hidden
        "
        style={{
          background:
            ambientBackground,
        }}
      />

      {/* =================================================
          MOVING LIGHT
      ================================================= */}

      <motion.div
        initial={{
          x: "-135%",
        }}
        animate={{
          x: "135%",
        }}
        transition={{
          repeat: Infinity,
          duration: 6.2,
          ease: "linear",
        }}
        className="
          pointer-events-none
          absolute
          left-0
          top-0
          h-full
          w-[40%]
        "
        style={{
          background: `
            linear-gradient(
              110deg,
              transparent 0%,
              ${palette.accent}18 45%,
              ${palette.accent}65 50%,
              ${palette.accent}18 55%,
              transparent 100%
            )
          `,
          filter: "blur(16px)",
          opacity: 0.85,
        }}
      />

      {/* =================================================
          INNER BAR
      ================================================= */}

      <div
        className="
          relative
          z-10
          flex
          h-full
          items-center
          justify-between
          px-3
          sm:px-5
          lg:px-6
        "
      >
        {/* =================================================
            LEFT
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            items-center
            gap-2.5
          "
        >
          {/* SIDEBAR TOGGLE */}

          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Buka atau tutup sidebar"
            className="
              group
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              text-white/85
              backdrop-blur-md
              transition-all
              duration-200
              hover:text-white
              active:scale-95
            "
            style={{
              backgroundColor:
                glassBackground,
              borderColor,
            }}
            onMouseEnter={(event) => {
              event.currentTarget.style.backgroundColor =
                glassHoverBackground;

              event.currentTarget.style.borderColor =
                `${palette.accent}70`;
            }}
            onMouseLeave={(event) => {
              event.currentTarget.style.backgroundColor =
                glassBackground;

              event.currentTarget.style.borderColor =
                borderColor;
            }}
          >
            <Menu
              size={19}
              strokeWidth={2}
              className="
                transition-transform
                duration-200
                group-hover:scale-105
              "
            />
          </button>

          {/* LOGO */}

          <div
            className="
              hidden
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              overflow-hidden
              rounded-xl
              border
              shadow-inner
              sm:flex
            "
            style={{
              backgroundColor:
                glassBackground,
              borderColor,
            }}
          >
            <img
              src={systemLogoUrl}
              alt={`Logo ${systemCompanyName}`}
              className="h-7 w-7 object-contain"
              onError={(event) => {
                event.currentTarget.src = "/logo-app.png";
              }}
            />
          </div>

          {/* COMPANY */}

          <div
            className="
              hidden
              min-w-0
              md:block
            "
          >
            <p
              className="
                truncate
                text-[10px]
                font-bold
                uppercase
                tracking-[0.18em]
              "
              style={{
                color:
                  isDark
                    ? "rgba(255,255,255,0.68)"
                    : "rgba(255,255,255,0.82)",
              }}
            >
              {adminName}
            </p>

            <p
              className="
                mt-0.5
                truncate
                text-xs
                font-semibold
                tracking-wide
              "
            >
              {systemCompanyName}
            </p>
          </div>
        </div>

        {/* =================================================
            CENTER
        ================================================= */}

        <div
          className="
            absolute
            left-1/2
            hidden
            -translate-x-1/2
            items-center
            gap-2
            sm:flex
          "
        >
          <div
            className="
              h-1.5
              w-1.5
              rounded-full
            "
            style={{
              backgroundColor:
                palette.accent,
              boxShadow: `
                0 0 12px
                ${palette.accent}
              `,
            }}
          />

          <h1
            className="
              text-sm
              font-bold
              tracking-[0.12em]
              sm:text-base
            "
          >
            ADMIN PANEL
          </h1>

          <span
            className="
              max-w-[30vw]
              truncate
              rounded-full
              border
              px-2
              py-0.5
              text-[8px]
              font-bold
              uppercase
              tracking-[0.14em]
            "
            style={{
              borderColor:
                `${palette.accent}45`,
              backgroundColor:
                `${palette.accent}18`,
            }}
            title={scopePillLabel}
          >
            {scopePillLabel}
          </span>
        </div>

        {/* =================================================
            RIGHT
        ================================================= */}

        <div
          className="
            ml-auto
            flex
            items-center
            gap-1.5
            sm:gap-2
          "
        >
          <AdminNotifications />

          {/* USER MENU */}

          <div
            className="
              ml-0.5
              border-l
              pl-2
            "
            style={{
              borderColor,
            }}
          >
            <AdminUserMenu
              user={user}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
