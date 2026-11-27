//=================================================
// apps\web\workspace\components\ModuleFavorite.tsx
//=================================================

"use client";

import Link from "next/link";

import {
  ChevronRight,
  Sparkles,
  Star,
} from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import { useTheme } from "@/components/ui/theme";
import { useWorkspace } from "../hooks/useWorkspace";
import { getMenuIcon } from "../utils/menu-utils";

/* =====================================================
   MODULE FAVORITE
===================================================== */

export default function ModuleFavorite() {
  const {
    menus,
    activeUnit,
  } = useWorkspace();

  const {
    palette,
  } = useTheme();

  const favorites = menus.slice(0, 6);

  if (!favorites.length) {
    return null;
  }

  return (
    <GlassCard
      className="
        group
        relative
        overflow-hidden
        rounded-[28px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-5
        shadow-sm
        transition-all
        duration-500
        hover:shadow-xl
        sm:p-6
      "
    >
      {/* =================================================
          AMBIENT GLOW — PRIMARY
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-24
          -top-24
          h-64
          w-64
          rounded-full
          opacity-[0.10]
          blur-3xl
          transition-transform
          duration-700
          group-hover:scale-110
        "
        style={{
          background: palette.primary,
        }}
      />

      {/* =================================================
          AMBIENT GLOW — ACCENT
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-28
          -left-24
          h-60
          w-60
          rounded-full
          opacity-[0.06]
          blur-3xl
        "
        style={{
          background: palette.accent,
        }}
      />

      {/* =================================================
          SUBTLE COLOR WASH
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          opacity-[0.025]
        "
        style={{
          background: `
            linear-gradient(
              135deg,
              ${palette.primary},
              transparent 42%,
              ${palette.secondary}
            )
          `,
        }}
      />

      {/* =================================================
          TOP EDGE
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          left-8
          right-8
          top-0
          h-px
          opacity-60
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.primary},
              ${palette.accent},
              transparent
            )
          `,
        }}
      />

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          relative
          mb-6
          flex
          items-center
          justify-between
          gap-4
        "
      >
        {/* =================================================
            TITLE AREA
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            items-center
            gap-3
          "
        >
          {/* FAVORITE ICON */}

          <div
            className="
              relative
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--brand-primary-soft)]
              shadow-sm
              transition-all
              duration-300
              group-hover:shadow-md
            "
          >
            <span
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                inset-0
                opacity-70
              "
              style={{
                background: `
                  linear-gradient(
                    135deg,
                    ${palette.primary}16,
                    transparent 55%,
                    ${palette.accent}10
                  )
                `,
              }}
            />

            <Star
              size={21}
              strokeWidth={2.1}
              className="
                relative
                z-10
                transition-transform
                duration-500
                group-hover:rotate-6
              "
              style={{
                color: palette.primary,
                fill: `${palette.primary}22`,
              }}
            />

            <span
              aria-hidden="true"
              className="
                absolute
                bottom-1.5
                right-1.5
                h-1.5
                w-1.5
                rounded-full
              "
              style={{
                background: palette.accent,
                boxShadow: `
                  0 0 0 3px
                  ${palette.accent}12,
                  0 0 12px
                  ${palette.accent}55
                `,
              }}
            />
          </div>

          {/* TITLE */}

          <div className="min-w-0">
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <h2
                className="
                  truncate
                  text-base
                  font-black
                  tracking-tight
                  text-[var(--fg)]
                  sm:text-lg
                "
              >
                Menu Favorit
              </h2>

              <Sparkles
                size={12}
                className="hidden sm:block"
                style={{
                  color: palette.accent,
                }}
              />
            </div>

            <p
              className="
                mt-1
                truncate
                text-[11px]
                leading-4
                text-[var(--text-soft)]
                sm:text-xs
              "
            >
              Akses cepat ke menu utama.
            </p>
          </div>
        </div>

        {/* =================================================
            QUICK ACCESS BADGE
        ================================================= */}

        <div
          className="
            hidden
            shrink-0
            items-center
            gap-1.5
            rounded-full
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-2.5
            py-1.5
            text-[9px]
            font-bold
            uppercase
            tracking-[0.12em]
            text-[var(--text-soft)]
            shadow-sm
            sm:flex
          "
        >
          <span
            className="
              flex
              h-4
              w-4
              items-center
              justify-center
              rounded-full
            "
            style={{
              background: `${palette.primary}10`,
              color: palette.primary,
            }}
          >
            <Sparkles
              size={10}
              strokeWidth={2.2}
            />
          </span>

          Quick Access
        </div>
      </div>

      {/* =================================================
          LIST
      ================================================= */}

      <div className="relative space-y-2.5">
        {favorites.map((menu, index) => {
          const Icon = getMenuIcon(menu.key);

          const route =
            typeof menu.route === "string"
              ? menu.route
              : "";

          const href = route
            .replace(
              ":unitUuid",
              activeUnit?.id ?? "",
            )
            .replace(
              ":unitId",
              activeUnit?.id ?? "",
            );

          return (
            <Link
              key={menu.id}
              href={href}
              className="
                group/item
                relative
                flex
                items-center
                justify-between
                gap-3
                overflow-hidden
                rounded-[20px]
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-3
                shadow-sm
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:shadow-lg
                focus:outline-none
                focus-visible:ring-2
                focus-visible:ring-[var(--primary)]
                focus-visible:ring-offset-2
                focus-visible:ring-offset-[var(--card)]
              "
            >
              {/* =================================================
                  HOVER COLOR WASH
              ================================================= */}

              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  inset-0
                  opacity-0
                  transition-opacity
                  duration-300
                  group-hover/item:opacity-100
                "
                style={{
                  background: `
                    radial-gradient(
                      circle at 10% 50%,
                      ${palette.primary}10,
                      transparent 52%
                    )
                  `,
                }}
              />

              {/* =================================================
                  HOVER ACCENT RAIL
              ================================================= */}

              <span
                aria-hidden="true"
                className="
                  absolute
                  inset-y-3
                  left-0
                  w-0.5
                  origin-bottom
                  scale-y-0
                  rounded-full
                  opacity-0
                  transition-all
                  duration-300
                  group-hover/item:scale-y-100
                  group-hover/item:opacity-100
                "
                style={{
                  background: `
                    linear-gradient(
                      180deg,
                      ${palette.primary},
                      ${palette.accent}
                    )
                  `,
                  boxShadow: `
                    0 0 12px
                    ${palette.primary}55
                  `,
                }}
              />

              {/* =================================================
                  CONTENT
              ================================================= */}

              <div
                className="
                  relative
                  flex
                  min-w-0
                  items-center
                  gap-3
                "
              >
                {/* =================================================
                    ICON
                ================================================= */}

                <div
                  className="
                    relative
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    overflow-hidden
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--brand-primary-soft)]
                    shadow-sm
                    transition-all
                    duration-300
                    group-hover/item:scale-105
                    group-hover/item:shadow-md
                  "
                >
                  <span
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      inset-0
                      opacity-0
                      transition-opacity
                      duration-300
                      group-hover/item:opacity-100
                    "
                    style={{
                      background: `
                        linear-gradient(
                          135deg,
                          ${palette.primary}18,
                          transparent 60%
                        )
                      `,
                    }}
                  />

                  <Icon
                    size={18}
                    strokeWidth={2}
                    className="
                      relative
                      z-10
                      transition-transform
                      duration-300
                      group-hover/item:scale-105
                    "
                    style={{
                      color: palette.primary,
                    }}
                  />
                </div>

                {/* =================================================
                    LABEL
                ================================================= */}

                <div className="min-w-0">
                  <div
                    className="
                      truncate
                      text-sm
                      font-bold
                      tracking-tight
                      text-[var(--fg)]
                      transition-colors
                      duration-300
                      group-hover/item:text-[var(--primary)]
                    "
                  >
                    {menu.label}
                  </div>

                  <div
                    className="
                      mt-0.5
                      truncate
                      font-mono
                      text-[10px]
                      text-[var(--text-muted)]
                    "
                  >
                    {menu.key}
                  </div>
                </div>
              </div>

              {/* =================================================
                  ACTION
              ================================================= */}

              <div
                className="
                  relative
                  flex
                  h-8
                  w-8
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-transparent
                  text-[var(--text-soft)]
                  transition-all
                  duration-300
                  group-hover/item:border-[var(--border-soft)]
                  group-hover/item:bg-[var(--card)]
                  group-hover/item:text-[var(--primary)]
                "
              >
                <ChevronRight
                  size={17}
                  className="
                    transition-transform
                    duration-300
                    group-hover/item:translate-x-0.5
                  "
                />
              </div>

              {/* =================================================
                  INDEX
              ================================================= */}

              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  right-2
                  top-1
                  font-mono
                  text-[9px]
                  font-bold
                  text-[var(--text-muted)]
                  opacity-40
                  transition-all
                  duration-300
                  group-hover/item:opacity-70
                "
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              {/* =================================================
                  BOTTOM GLOW
              ================================================= */}

              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  bottom-0
                  left-1/2
                  h-px
                  w-0
                  -translate-x-1/2
                  opacity-0
                  transition-all
                  duration-500
                  group-hover/item:w-2/3
                  group-hover/item:opacity-70
                "
                style={{
                  background: `
                    linear-gradient(
                      90deg,
                      transparent,
                      ${palette.primary},
                      ${palette.accent},
                      transparent
                    )
                  `,
                }}
              />
            </Link>
          );
        })}
      </div>

      {/* =================================================
          FOOTER
      ================================================= */}

      <div
        className="
          relative
          mt-5
          flex
          items-center
          justify-between
          gap-3
          border-t
          border-[var(--border-soft)]
          pt-4
        "
      >
        <div
          className="
            flex
            items-center
            gap-2
          "
        >
          <span
            className="
              flex
              h-5
              min-w-5
              items-center
              justify-center
              rounded-full
              px-1.5
              font-mono
              text-[9px]
              font-bold
            "
            style={{
              background: `${palette.primary}10`,
              color: palette.primary,
            }}
          >
            {favorites.length}
          </span>

          <span
            className="
              text-[10px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            menu tersedia
          </span>
        </div>

        <div
          className="
            flex
            items-center
            gap-1.5
            text-[9px]
            font-bold
            uppercase
            tracking-[0.12em]
            text-[var(--text-muted)]
          "
        >
          <span
            className="
              h-1.5
              w-1.5
              rounded-full
            "
            style={{
              background: palette.success,
              boxShadow: `
                0 0 0 3px
                ${palette.success}10
              `,
            }}
          />

          Quick navigation
        </div>
      </div>

      {/* =================================================
          BOTTOM EDGE
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          bottom-0
          left-8
          right-8
          h-px
          opacity-30
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.primary},
              ${palette.accent},
              transparent
            )
          `,
        }}
      />
    </GlassCard>
  );
}
