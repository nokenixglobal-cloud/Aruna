//======================================================
// apps/web/components/sidebar-tenant/SidebarTenantMenu.tsx
//======================================================

"use client";

import {
  useMemo,
  useState,
} from "react";

import SidebarTenantItem from "./SidebarTenantItem";

import {
  buildSidebarTenantMenuGroups,
} from "./SidebarTenantUtils";

import type {
  SidebarTenantMenuProps,
} from "./types";

/* =====================================================
   COMPONENT
===================================================== */

export default function SidebarTenantMenu({
  menus,
  actionCount = 0,
  onNavigate,
  isOpen,
}: SidebarTenantMenuProps) {
  /*
   * Group dibentuk berdasarkan order_number.
   *
   * Tidak menggunakan useEffect sehingga tidak
   * menyebabkan infinite update.
   */
  const menuGroups = useMemo(
    () =>
      buildSidebarTenantMenuGroups(
        menus,
      ),
    [menus],
  );

  /*
   * Menyimpan status buka/tutup setiap group.
   *
   * Group yang belum memiliki state akan
   * terbuka secara default.
   */
  const [
    expandedGroups,
    setExpandedGroups,
  ] = useState<
    Record<string, boolean>
  >({});

  if (!menuGroups.length) {
    return null;
  }

  const toggleGroup = (
    groupKey: string,
  ) => {
    setExpandedGroups((current) => ({
      ...current,
      [groupKey]: !(
        current[groupKey] ?? true
      ),
    }));
  };

  const renderMenu = (
    menu: (typeof menus)[number],
  ) => (
    <SidebarTenantItem
      key={String(menu.id)}
      menu={menu}
      actionCount={actionCount}
      onNavigate={onNavigate}
      isOpen={isOpen}
      depth={0}
    />
  );

  return (
    <div
      className={
        isOpen
          ? "space-y-5"
          : "space-y-3"
      }
    >
      {menuGroups.map(
        (group, groupIndex) => {
          if (group.label === null) {
            return (
              <div
                key={group.key}
                className={
                  isOpen
                      ? group.label === "Overview"
                        ? "space-y-1 pl-3"
                        : "space-y-1"
                      : "space-y-3"
                }
              >
                {group.menus.map(renderMenu)}
              </div>
            );
          }

          const isExpanded =
            expandedGroups[group.key] ??
            true;

          const groupContentId =
            `sidebar-group-${group.key}`;

          return (
            <section
              key={group.key}
              aria-label={group.label}
              className="w-full"
            >
              {/* =============================================
                  GROUP HEADER
              ============================================= */}

              {isOpen ? (
                <button
                  type="button"
                  onClick={() =>
                    toggleGroup(group.key)
                  }
                  aria-expanded={isExpanded}
                  aria-controls={groupContentId}
                  className="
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
                  "
                >
                  <span
                    className="
                      h-1.5
                      w-1.5
                      shrink-0
                      rounded-full
                      bg-[var(--primary)]
                      shadow-[0_0_8px_color-mix(in_srgb,var(--primary)_35%,transparent)]
                    "
                  />

                  <span
                    className="
                      min-w-0
                      flex-1
                      truncate
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-[0.14em]
                      text-[var(--text-soft)]
                      transition-colors
                      duration-200
                      group-hover:text-[var(--primary)]
                    "
                  >
                    {group.label}
                  </span>

                  <span
                    className="
                      h-px
                      min-w-0
                      flex-1
                      bg-[var(--border-soft)]
                    "
                  />

                </button>
              ) : (
                <>
                  {groupIndex > 0 && (
                    <div
                      className="
                        mx-auto
                        mb-3
                        h-px
                        w-8
                        bg-[var(--border-soft)]
                      "
                    />
                  )}

                  <span className="sr-only">
                    {group.label}
                  </span>
                </>
              )}

              {/* =============================================
                  GROUP MENUS
              ============================================= */}

              {isExpanded && (
                <div
                  id={groupContentId}
                  className={
                    isOpen
                      ? group.label === "Overview"
                        ? "space-y-1 pl-3"
                        : "space-y-1"
                      : "space-y-3"
                  }
                >
                  {group.menus.map(renderMenu)}
                </div>
              )}
            </section>
          );
        },
      )}
    </div>
  );
}
