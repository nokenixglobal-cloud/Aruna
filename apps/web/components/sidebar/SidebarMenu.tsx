//======================================================
// apps/web/components/sidebar/SidebarMenu.tsx
//======================================================

"use client";

import { Store } from "lucide-react";
import { usePathname } from "next/navigation";
import SidebarSection from "./SidebarSection";
import SidebarUnitSection from "./SidebarUnitSection";

import type {
  SidebarMenuProps,
} from "./types";

interface SidebarMenuWithOpenProps
  extends SidebarMenuProps {
  isOpen: boolean;
}

export default function SidebarMenu({
  menus,
  units,
  activeUnit,
  user,
  isAdminMode,
  onNavigate,
  isOpen,
}: SidebarMenuWithOpenProps) {
  const pathname = usePathname();
  const tenantId = String(user?.tenant_id ?? user?.tenant?.id ?? "").trim();
  const tenantHref = tenantId ? `/dashboard/${tenantId}` : "";
  const isTenantActive = Boolean(
    tenantHref && (pathname === tenantHref || pathname.startsWith(`${tenantHref}/`)),
  );

  /*
   * =====================================================
   * ROOT MENUS
   *
   * Menu utama berasal dari root menu DB.
   *
   * parent_id === null / undefined
   * =====================================================
   */

  const rootMenus = Array.isArray(menus)
    ? menus.filter(
        (menu) =>
          menu.parent_id === null ||
          menu.parent_id === undefined,
      )
    : [];

  const companyNavigationMenus = rootMenus.filter((menu) => {
    const key = String(menu.key ?? "").trim().toLowerCase().replace(/_/g, "-");
    const route = String(menu.route ?? "").trim().toLowerCase();
    const label = String(menu.label ?? "").trim().toLowerCase();
    return key !== "employee" &&
      label !== "employee" &&
      !/\/employee(?:\/|$)/i.test(route);
  });

  /*
   * =====================================================
   * SECTION TEXT
   *
   * Expanded:
   * - tampilkan judul
   * - tampilkan deskripsi
   * - tampilkan divider
   *
   * Collapsed:
   * - seluruh section heading disembunyikan
   * - hanya icon menu yang tampil
   * =====================================================
   */

  const showSectionText = isOpen;

  /*
   * =====================================================
   * SECTION HEADER
   * =====================================================
   */

  const SectionHeader = ({
    title,
    description,
    accent,
  }: {
    title: string;
    description: string;
    accent: "primary" | "accent";
  }) => {
    if (!showSectionText) {
      return null;
    }

    const accentColor =
      accent === "primary"
        ? "var(--primary)"
        : "var(--accent)";

    return (
      <div
        className="
          mb-2.5
          px-2
        "
      >
        <div
          className="
            flex
            items-center
            gap-2
          "
        >
          {/* ACCENT DOT */}

          <span
            className="
              h-1.5
              w-1.5
              shrink-0
              rounded-full
            "
            style={{
              background:
                accentColor,
              boxShadow:
                `0 0 8px ${accentColor}`,
            }}
          />

          {/* TITLE */}

          <span
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-[var(--fg)]
            "
          >
            {title}
          </span>

          {/* DIVIDER */}

          <span
            className="
              h-px
              flex-1
              bg-[var(--border-soft)]
            "
          />
        </div>

        {/* DESCRIPTION */}

        <p
          className="
            mt-1
            pl-3.5
            text-[9px]
            leading-4
            text-[var(--text-soft)]
          "
        >
          {description}
        </p>
      </div>
    );
  };

  /*
   * =====================================================
   * RENDER
   * =====================================================
   */

  return (
    <div
      className={`
        ${
          isOpen
            ? "space-y-5"
            : "space-y-3"
        }
      `}
    >
      {/* =================================================
          NAVIGASI UTAMA
      ================================================= */}

      <section>
        <SectionHeader
          title="Navigasi Utama"
          description="Akses fitur dan informasi perusahaan"
          accent="primary"
        />

        <SidebarSection
          menus={companyNavigationMenus}
          activeUnit={activeUnit}
          onNavigate={onNavigate}
        />
      </section>

      {/* =================================================
          TENANT / TOKO
      ================================================= */}

      {!isAdminMode && tenantId && (
        <section>
          <SectionHeader
            title="Toko / Tenant"
            description="Buka dashboard toko Anda"
            accent="accent"
          />
          <button
            type="button"
            onClick={() => onNavigate(tenantHref)}
            aria-current={isTenantActive ? "page" : undefined}
            title={!isOpen ? user?.tenant?.name || "Dashboard Toko" : undefined}
            className={`group relative flex min-h-10 w-full items-center overflow-hidden rounded-xl border text-left transition-colors ${isOpen ? "gap-3 px-3" : "justify-center px-2"} ${isTenantActive ? "border-[var(--primary)]/20 bg-[var(--brand-primary-soft)] text-[var(--primary)]" : "border-transparent text-[var(--fg)] hover:border-[var(--border-soft)] hover:bg-[var(--surface-soft)]"}`}
          >
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${isTenantActive ? "border-[var(--primary)]/20 bg-[var(--primary)]/10 text-[var(--primary)]" : "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--primary)]"}`}>
              <Store size={18} strokeWidth={2} />
            </span>
            {isOpen && (
              <span className={`min-w-0 flex-1 truncate text-sm ${isTenantActive ? "font-semibold" : "font-medium"}`}>
                {user?.tenant?.name || "Dashboard Toko"}
              </span>
            )}
          </button>
        </section>
      )}

      {/* =================================================
          UNIT USAHA
      ================================================= */}

      {!isAdminMode && (
        <section>
          <SectionHeader
            title="Unit Usaha"
            description="Kelola dan akses unit bisnis Anda"
            accent="accent"
          />

          <SidebarUnitSection
            units={units}
            activeUnit={activeUnit}
            isAdminMode={!!isAdminMode}
            isOpen={isOpen}
            onNavigate={onNavigate}
          />
        </section>
      )}
    </div>
  );
}

