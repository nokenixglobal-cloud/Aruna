//======================================================
// apps/web/components/sidebar-tenant/SidebarTenantItem.tsx
//======================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  usePathname,
} from "next/navigation";

import { getIcon } from "@/constants/icons";
import { useDashboard } from "@/app/dashboard/_core";

import { buildTenantRoute } from "./SidebarTenantUtils";

import type {
  SidebarTenantItemProps,
} from "./types";

/* =====================================================
   CONSTANT
===================================================== */

const MAX_MENU_DEPTH = 6;

/* =====================================================
   COMPONENT
===================================================== */

export default function SidebarTenantItem({
  menu,
  actionCount = 0,
  onNavigate,
  isOpen = true,
  depth = 0,
}: SidebarTenantItemProps) {
  const pathname = usePathname();
  const { tenant } = useDashboard();

  const Icon = getIcon(menu.icon);

  /* ===================================================
     CONTEXT UUID
  =================================================== */

  const routeContextUuid = pathname?.split("/")[2] ?? "";
  const contextUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(routeContextUuid)
    ? routeContextUuid
    : String(tenant?.id ?? "");

  /* ===================================================
     ROUTE
  =================================================== */

  const href = buildTenantRoute(
    menu.route,
    contextUuid,
  );

  const normalizePath = (path: string) =>
    path.length > 1 ? path.replace(/\/+$/, "") : path;

  const dashboardHref = contextUuid
    ? `/dashboard/${contextUuid}`
    : "";

  const isRouteActive = (routeHref: string) => {
    if (!routeHref || routeHref === "/") return false;

    const normalizedHref = normalizePath(routeHref);
    const normalizedPathname = normalizePath(pathname ?? "");

    // Dashboard is the tenant root. A prefix match would incorrectly keep
    // it active on every page inside the same tenant context.
    if (normalizedHref === dashboardHref) {
      return normalizedPathname === normalizedHref;
    }

    return normalizedPathname === normalizedHref ||
      normalizedPathname.startsWith(`${normalizedHref}/`);
  };

  /* ===================================================
     CHILD MENUS
  =================================================== */

  /**
   * Children sudah dibentuk oleh:
   *
   * buildSidebarTenantMenuTree()
   *
   * Relasi child ditentukan dari:
   *
   * child.parent_id === parent.id
   *
   * Tidak menggunakan menu.level.
   */
  const children = useMemo(() => {
    if (depth >= MAX_MENU_DEPTH) {
      return [];
    }

    return (menu.children ?? []).filter(
      (child) =>
        child.is_visible !== false &&
        child.is_active !== false,
    );
  }, [
    depth,
    menu.children,
  ]);

  /**
   * Inilah penentu utama chevron.
   *
   * Jika menu level 2 memiliki child,
   * nilainya true.
   */
  const hasChildren =
    children.length > 0;
  const isMarketplaceOrdersMenu = String(menu.route ?? "").toLowerCase().includes("pesanan-marketplace");
  const showActionBadge = isMarketplaceOrdersMenu && actionCount > 0;

  /* ===================================================
     ACTIVE STATE
  =================================================== */

  const isCurrent = isRouteActive(href);

  const hasActiveChild =
    children.some((child) => {
      const childHref =
        buildTenantRoute(
          child.route,
          contextUuid,
        );

      return isRouteActive(childHref);
    });

  /* ===================================================
     EXPAND STATE
  =================================================== */

  const [
    isExpanded,
    setIsExpanded,
  ] = useState(
    isCurrent ||
      hasActiveChild,
  );

  useEffect(() => {
    if (
      isCurrent ||
      hasActiveChild
    ) {
      setIsExpanded(true);
    }
  }, [
    isCurrent,
    hasActiveChild,
  ]);

  /* ===================================================
     NAVIGATION
  =================================================== */

  const handleNavigate = () => {
    /*
     * Menu yang memiliki child
     * berfungsi sebagai dropdown.
     */
    if (hasChildren) {
      /*
       * Saat sidebar terbuka,
       * klik parent membuka/menutup child.
       */
      if (isOpen) {
        setIsExpanded(
          (previous) => !previous,
        );

        return;
      }

      /*
       * Saat sidebar collapsed,
       * klik parent menuju route parent.
       */
      onNavigate(href);
      return;
    }

    /*
     * Menu tanpa child langsung
     * menuju route-nya.
     */
    onNavigate(href);
  };

  const handleChildNavigate = (
    childRoute:
      | string
      | null
      | undefined,
  ) => {
    onNavigate(
      buildTenantRoute(
        childRoute,
        contextUuid,
      ),
    );
  };

  /* ===================================================
     STYLE
  =================================================== */

  const leftPadding =
    isOpen
      ? Math.min(depth * 12, 48)
      : 0;

  const isGroupHeading =
    isOpen && hasChildren;
  const childrenId =
    `sidebar-menu-group-${String(menu.id)}`;

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div className="w-full">
      {/* =================================================
          MENU ITEM
      ================================================= */}

      <button
        type="button"
        onClick={handleNavigate}
        title={!isOpen ? menu.label : undefined}
        aria-label={menu.label}
        aria-current={isCurrent ? "page" : undefined}
        aria-expanded={isGroupHeading ? isExpanded : undefined}
        aria-controls={isGroupHeading ? childrenId : undefined}
        className={
          isGroupHeading
            ? `
              group
              mb-2
              flex
              w-full
              items-center
              gap-2
              rounded-lg
              px-2
              py-1.5
              text-left
              transition-colors
              duration-200
              hover:bg-[var(--surface-soft)]
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-[var(--primary)]
              focus-visible:ring-offset-1
              focus-visible:ring-offset-[var(--card)]
            `
            : `
              group
              relative
              flex
              min-h-10
              w-full
              items-center
              overflow-hidden
              rounded-xl
              border
              text-left
              transition-all
              duration-200
              ease-out
              active:scale-[0.98]
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-[var(--primary)]
              focus-visible:ring-offset-1
              focus-visible:ring-offset-[var(--card)]
              ${isOpen ? "gap-3 px-3" : "justify-center px-2"}
              ${
                isCurrent
                  ? "border-[var(--primary)]/25 bg-[var(--brand-primary-soft)]"
                  : "border-transparent hover:border-[var(--border-soft)] hover:bg-[var(--surface-soft)]"
              }
            `
        }
        style={
          isGroupHeading
            ? undefined
            : {
                paddingLeft: isOpen
                  ? `${12 + leftPadding}px`
                  : undefined,
              }
        }
      >
        {isGroupHeading ? (
          <>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)] shadow-[0_0_8px_color-mix(in_srgb,var(--primary)_35%,transparent)]" />
            <span className="min-w-0 flex-1 truncate text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)] transition-colors group-hover:text-[var(--primary)]">
              {menu.label}
            </span>
            <span className="h-px min-w-0 flex-1 bg-[var(--border-soft)]" />
          </>
        ) : (
          <>
            <span
              className={`
                pointer-events-none absolute left-0 top-1/2 h-0 w-0.5 -translate-y-1/2 rounded-full bg-[var(--primary)] transition-all duration-200
                ${isCurrent ? "h-6 opacity-100" : "opacity-0 group-hover:h-5 group-hover:opacity-100"}
              `}
            />

            {Icon && (
              <span
                className={`
                  relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border shadow-sm transition-all duration-200
                  ${
                    isCurrent
                      ? "border-[var(--primary)]/30 bg-[var(--card)] text-[var(--primary)]"
                      : "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--primary)] group-hover:border-[var(--primary)]/25 group-hover:bg-[var(--brand-primary-soft)]"
                  }
                  ${!isOpen ? "h-9 w-9" : ""}
                `}
              >
                <Icon
                  size={depth > 0 ? 17 : 20}
                  strokeWidth={2}
                  className="transition-transform duration-200 group-hover:scale-105"
                />
                {showActionBadge && !isOpen && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-[var(--card)] bg-rose-500 px-1 text-[9px] font-extrabold leading-none text-white">{actionCount > 99 ? "99+" : actionCount}</span>}
              </span>
            )}

            {isOpen && (
              <span
                className={`
                  min-w-0 flex-1 truncate leading-5 transition-colors duration-200
                  ${
                    isCurrent
                      ? "text-[14px] font-semibold text-[var(--primary)]"
                      : "text-[14px] font-medium text-[var(--fg)] group-hover:text-[var(--primary)]"
                  }
                `}
              >
                {menu.label}
              </span>
            )}

            {isOpen && showActionBadge && <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-extrabold leading-none text-white">{actionCount > 99 ? "99+" : actionCount}</span>}

            {isOpen && !hasChildren && (
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)] transition-opacity duration-200 ${isCurrent ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
              />
            )}
          </>
        )}
      </button>

      {/* =================================================
          CHILD MENUS
      ================================================= */}

      {isGroupHeading && (
        <div
          className={`
            grid
            transition-[grid-template-rows,opacity]
            duration-200
            ease-out

            ${
              isExpanded
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            }
          `}
          id={childrenId}
        >
          <div
            className="
              min-h-0
              overflow-hidden
            "
          >
            <div className="space-y-1">
              {children.map(
                (child) => (
                  <SidebarTenantItem
                    key={String(child.id)}
                    menu={child}
                    actionCount={actionCount}
                    onNavigate={handleChildNavigate}
                    isOpen={isOpen}
                    depth={0}
                  />
                ),
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
