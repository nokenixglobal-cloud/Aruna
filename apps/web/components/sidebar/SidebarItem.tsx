//======================================================
// apps/web/components/sidebar/SidebarItem.tsx
//======================================================

"use client";

import { getIcon } from "@/constants/icons";
import { LockKeyhole } from "lucide-react";

import { buildRoute } from "./SidebarUtils";

import type {
  SidebarMenuItem,
  SidebarUnit,
} from "./types";

interface SidebarItemProps {
  menu: SidebarMenuItem;
  activeUnit: SidebarUnit | null;
  onNavigate: (href: string) => void;
  isOpen?: boolean;
}

export default function SidebarItem({
  menu,
  activeUnit,
  onNavigate,
  isOpen = true,
}: SidebarItemProps) {
  /*
   * =====================================================
   * ICON
   * =====================================================
   */

  const Icon = getIcon(menu.icon);

  /*
   * =====================================================
   * ROUTE
   * =====================================================
   */

  const href = buildRoute(menu.route, {
    isAdminMode: false,
    unitUuid: activeUnit?.id,
    module: menu.module,
  });

  /*
   * =====================================================
   * NAVIGATE
   * =====================================================
   */

  const handleNavigate = () => {
    onNavigate(href);
  };

  /*
   * =====================================================
   * RENDER
   * =====================================================
   */

  return (
    <button
      type="button"
      onClick={handleNavigate}
      title={!isOpen || menu.is_locked ? `${menu.label}${menu.is_locked ? " — Add-on Approval nonaktif" : ""}` : undefined}
      aria-label={`${menu.label}${menu.is_locked ? ", Add-on Approval nonaktif" : ""}`}
      className={`
        group
        relative
        flex
        min-h-10
        w-full
        items-center
        overflow-hidden
        rounded-xl
        border
        border-transparent
        text-left
        transition-all
        duration-200
        ease-out

        ${
          isOpen
            ? "gap-3 px-3"
            : "justify-center px-2"
        }

        hover:border-[var(--border-soft)]
        hover:bg-[var(--surface-soft)]

        active:scale-[0.98]

        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--primary)]
        focus-visible:ring-offset-1
        focus-visible:ring-offset-[var(--card)]
      `}
    >
      {/* =================================================
          HOVER ACCENT
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          left-0
          top-1/2
          h-0
          w-0.5
          -translate-y-1/2
          rounded-full
          bg-[var(--primary)]
          opacity-0
          transition-all
          duration-200
          group-hover:h-5
          group-hover:opacity-100
        "
      />

      {/* =================================================
          ICON
      ================================================= */}

      {Icon && (
        <span
          className={`
            relative
            flex
            h-8
            w-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            text-[var(--primary)]
            shadow-sm
            transition-all
            duration-200

            group-hover:border-[var(--primary)]/25
            group-hover:bg-[var(--brand-primary-soft)]
            group-hover:shadow-[0_0_14px_color-mix(in_srgb,var(--primary)_10%,transparent)]

            ${
              !isOpen
                ? "h-9 w-9"
                : ""
            }
          `}
        >
          <Icon
            size={20}
            strokeWidth={2}
            className="
              transition-transform
              duration-200
              ease-out
              group-hover:scale-105
            "
          />
        </span>
      )}

      {/* =================================================
          LABEL
      ================================================= */}

      {isOpen && (
        <span
          className="
            min-w-0
            flex-1
            truncate
            leading-5
            text-[14px]
            font-medium
            text-[var(--fg)]
            transition-colors
            duration-200
            group-hover:text-[var(--primary)]
          "
        >
          {menu.label}
        </span>
      )}

      {isOpen && menu.is_locked && (
        <span className="shrink-0 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[9px] font-semibold text-amber-700 dark:text-amber-300">
          Terkunci
        </span>
      )}

      {/* =================================================
          END INDICATOR
      ================================================= */}

      {isOpen && (
        <span
          className="
            shrink-0
            text-[var(--accent)]
            opacity-0
            transition-all
            duration-200
            group-hover:opacity-100
          "
        >
          {menu.is_locked ? <LockKeyhole size={14} /> : <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />}
        </span>
      )}
    </button>
  );
}
