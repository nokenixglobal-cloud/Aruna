//======================================================
// apps\web\shared\unit-features\pengaturan\components\SettingsMenuCard.tsx
//======================================================

"use client";

import Link from "next/link";
import type { DashboardMenu } from "@/app/dashboard/_core/types";

/* =====================================================
 * PROPS
 * ===================================================== */

interface SettingsMenuCardProps {
  menu: DashboardMenu;
  href: string;
}

/* =====================================================
 * COMPONENT
 * ===================================================== */

export default function SettingsMenuCard({
  menu,
  href,
}: SettingsMenuCardProps) {

  return (
    <Link
      href={href}
      className="
        group
        block
        h-full
        rounded-2xl
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--primary)]
        focus-visible:ring-offset-2
        focus-visible:ring-offset-[var(--surface)]
      "
    >

      <div
        className="
          relative
          h-full
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          p-5
          shadow-sm
          transition-all
          duration-300
          hover:-translate-y-1
          hover:border-[var(--primary)]/40
          hover:shadow-lg
        "
      >

        {/* =================================================
            THEME GLOW
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            -right-10
            -top-10
            h-24
            w-24
            rounded-full
            opacity-0
            blur-3xl
            transition-opacity
            duration-300
            group-hover:opacity-15
          "
          style={{
            background:
              "var(--primary)",
          }}
        />

        {/* =================================================
            TOP ACCENT
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            left-5
            right-5
            top-0
            h-px
            opacity-0
            transition-opacity
            duration-300
            group-hover:opacity-70
          "
          style={{
            background: `
              linear-gradient(
                90deg,
                transparent,
                var(--primary),
                var(--accent),
                transparent
              )
            `,
          }}
        />

        <div className="relative z-10">

          {/* =================================================
              ICON + TITLE
          ================================================= */}

          <div
            className="
              flex
              items-start
              gap-3
            "
          >

            {/* ICON */}

            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
                transition-all
                duration-300
                group-hover:scale-105
                group-hover:border-[var(--primary)]/30
              "
            >

              <MenuIcon
                menu={menu}
              />

            </div>

            {/* TITLE + DESCRIPTION */}

            <div
              className="
                min-w-0
                pt-0.5
              "
            >

              <h2
                className="
                  truncate
                  text-sm
                  font-semibold
                  leading-5
                  text-[var(--fg)]
                  transition-colors
                  duration-200
                  group-hover:text-[var(--primary)]
                "
              >
                {menu.label}
              </h2>

              <p
                className="
                  mt-1
                  line-clamp-2
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                {getMenuDescription(menu)}
              </p>

            </div>

          </div>

          {/* =================================================
              FOOTER
          ================================================= */}

          <div
            className="
              mt-5
              flex
              items-center
              justify-between
            "
          >

            <span
              className="
                max-w-[75%]
                truncate
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              {menu.label}
            </span>

            <span
              className="
                flex
                h-7
                w-7
                items-center
                justify-center
                rounded-lg
                bg-[var(--surface-soft)]
                text-[var(--text-soft)]
                transition-all
                duration-200
                group-hover:bg-[var(--brand-primary-soft)]
                group-hover:text-[var(--primary)]
              "
              aria-hidden="true"
            >
              →
            </span>

          </div>

        </div>

      </div>

    </Link>
  );
}

/* =====================================================
 * ICON
 *
 * Icon berasal dari database:
 *
 * menu.icon
 *
 * Registry:
 *
 * apps/web/constants/icons.ts
 * ===================================================== */

function MenuIcon({
  menu,
}: {
  menu: DashboardMenu;
}) {

  const Icon =
    getMenuIcon(menu);

  if (!Icon) {
    return null;
  }

  return (
    <Icon
      size={21}
      strokeWidth={1.9}
      aria-hidden="true"
    />
  );
}

/* =====================================================
 * DESCRIPTION
 *
 * Menggunakan description dari database.
 *
 * Fallback dibuat netral.
 * ===================================================== */

function getMenuDescription(
  menu: DashboardMenu,
): string {

  const menuWithDescription =
    menu as DashboardMenu & {
      description?: string | null;
      desc?: string | null;
    };

  return (
    menuWithDescription.description ??
    menuWithDescription.desc ??
    "Kelola pengaturan menu ini."
  );
}

/* =====================================================
 * ICON RESOLVER
 *
 * Mendukung:
 *
 * menu.icon
 * menu.icon_name
 *
 * Icon diambil dari registry:
 *
 * @/constants/icons
 * ===================================================== */

function getMenuIcon(
  menu: DashboardMenu,
): React.ComponentType<{
  size?: number;
  strokeWidth?: number;
  className?: string;
}> | null {

  const menuData =
    menu as DashboardMenu & {
      icon?: string | null;
      icon_name?: string | null;
    };

  const iconName =
    menuData.icon ??
    menuData.icon_name ??
    null;

  if (!iconName) {
    return null;
  }

  /*
   * Registry icon aplikasi.
   */

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const {
    getIcon,
  } = require("@/constants/icons");

  return (
    getIcon(
      iconName,
    ) ?? null
  );
}