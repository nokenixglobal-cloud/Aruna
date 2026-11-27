//==================================================
// apps\web\workspace\components\ModuleQuickMenu.tsx
//==================================================

"use client";

import Link from "next/link";

import {
  ArrowUpRight,
  ChevronRight,
  Command,
  Sparkles,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

import { useTheme } from "@/components/ui/theme";

import { useWorkspace } from "../hooks/useWorkspace";

import {
  getMenuIcon,
} from "../utils/menu-utils";

/* =====================================================
   QUICK MENU
===================================================== */

export default function ModuleQuickMenu() {

  const {
    menus,
    activeUnit,
  } = useWorkspace();

  const {
    palette,
  } = useTheme();


  if (!menus.length) {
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
          AMBIENT BACKGROUND
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -left-24
          -top-24
          h-56
          w-56
          rounded-full
          opacity-[0.12]
          blur-3xl
          transition-transform
          duration-700
          group-hover:scale-110
        "
        style={{
          background:
            palette.primary,
        }}
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-28
          -right-24
          h-60
          w-60
          rounded-full
          opacity-[0.08]
          blur-3xl
        "
        style={{
          background:
            palette.accent,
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
              transparent 45%,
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
          opacity-50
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
          items-start
          justify-between
          gap-4
        "
      >

        {/* =================================================
            HEADER TITLE
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            items-start
            gap-3
          "
        >

          {/* ICON */}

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
                opacity-60
              "
              style={{
                background: `
                  linear-gradient(
                    135deg,
                    ${palette.primary}12,
                    transparent 55%,
                    ${palette.accent}10
                  )
                `,
              }}
            />

            <Command
              size={20}
              strokeWidth={2.1}
              className="relative z-10"
              style={{
                color:
                  palette.primary,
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
                Menu Operasional
              </h2>

              <Sparkles
                size={12}
                className="hidden sm:block"
                style={{
                  color:
                    palette.accent,
                }}
              />

            </div>

            <p
              className="
                mt-1
                text-[11px]
                leading-4
                text-[var(--text-soft)]
                sm:text-xs
              "
            >
              Pilih modul untuk mulai bekerja.
            </p>

          </div>

        </div>


        {/* =================================================
            MODULE COUNT
        ================================================= */}

        <div
          className="
            flex
            shrink-0
            items-center
            gap-1.5
            rounded-full
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-2.5
            py-1.5
            shadow-sm
          "
        >

          <span
            className="
              h-1.5
              w-1.5
              rounded-full
            "
            style={{
              background:
                palette.success,
              boxShadow:
                `0 0 0 3px ${palette.success}12`,
            }}
          />

          <span
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            {menus.length} Modul
          </span>

        </div>

      </div>


      {/* =================================================
          GRID
      ================================================= */}

      <div
        className="
          relative
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-2
          lg:grid-cols-3
          xl:grid-cols-4
        "
      >

        {menus.map(
          (
            menu,
            index,
          ) => {

            const Icon =
              getMenuIcon(
                menu.key,
              );

            const route =
              typeof menu.route ===
              "string"
                ? menu.route
                : "";

            const href =
              route
                .replace(
                  ":unitUuid",
                  activeUnit?.id ??
                    "",
                )
                .replace(
                  ":unitId",
                  activeUnit?.id ??
                    "",
                );


            return (

              <Link
                key={menu.id}
                href={href}
                className="
                  group/menu
                  relative
                  overflow-hidden
                  rounded-[22px]
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-4
                  shadow-sm
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-xl
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[var(--primary)]
                  focus-visible:ring-offset-2
                  focus-visible:ring-offset-[var(--card)]
                "
              >

                {/* =================================================
                    CARD HOVER WASH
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
                    group-hover/menu:opacity-100
                  "
                  style={{
                    background: `
                      radial-gradient(
                        circle at 15% 15%,
                        ${palette.primary}12,
                        transparent 55%
                      )
                    `,
                  }}
                />


                {/* =================================================
                    TOP ACCENT
                ================================================= */}

                <span
                  aria-hidden="true"
                  className="
                    absolute
                    left-1/2
                    top-0
                    h-0.5
                    w-0
                    -translate-x-1/2
                    rounded-full
                    opacity-0
                    transition-all
                    duration-300
                    group-hover/menu:w-1/2
                    group-hover/menu:opacity-100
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
                    CONTENT TOP
                ================================================= */}

                <div
                  className="
                    relative
                    flex
                    items-center
                    justify-between
                  "
                >

                  {/* ICON */}

                  <div
                    className="
                      relative
                      flex
                      h-11
                      w-11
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
                      group-hover/menu:scale-105
                      group-hover/menu:shadow-md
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
                        group-hover/menu:opacity-100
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
                      size={20}
                      strokeWidth={2}
                      className="
                        relative
                        z-10
                        transition-transform
                        duration-300
                        group-hover/menu:scale-105
                      "
                      style={{
                        color:
                          palette.primary,
                      }}
                    />

                  </div>


                  {/* ARROW */}

                  <div
                    className="
                      relative
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-transparent
                      text-[var(--text-soft)]
                      transition-all
                      duration-300
                      group-hover/menu:border-[var(--border-soft)]
                      group-hover/menu:bg-[var(--card)]
                      group-hover/menu:text-[var(--primary)]
                    "
                  >

                    <ChevronRight
                      size={16}
                      className="
                        transition-transform
                        duration-300
                        group-hover/menu:translate-x-0.5
                      "
                    />

                  </div>

                </div>


                {/* =================================================
                    LABEL
                ================================================= */}

                <div className="relative mt-5">

                  <div
                    className="
                      truncate
                      text-sm
                      font-bold
                      tracking-tight
                      text-[var(--fg)]
                      transition-colors
                      duration-300
                      group-hover/menu:text-[var(--primary)]
                    "
                  >
                    {menu.label}
                  </div>


                  <div
                    className="
                      mt-1
                      line-clamp-2
                      min-h-[32px]
                      text-[11px]
                      leading-relaxed
                      text-[var(--text-soft)]
                    "
                  >
                    Buka modul {menu.label}
                  </div>

                </div>


                {/* =================================================
                    FOOTER
                ================================================= */}

                <div
                  className="
                    relative
                    mt-4
                    flex
                    items-center
                    justify-between
                    border-t
                    border-[var(--border-soft)]
                    pt-3
                  "
                >

                  <span
                    className="
                      rounded-full
                      border
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      px-2
                      py-0.5
                      font-mono
                      text-[9px]
                      font-semibold
                      text-[var(--text-soft)]
                    "
                  >
                    {String(
                      index + 1,
                    ).padStart(
                      2,
                      "0",
                    )}
                  </span>


                  <span
                    className="
                      flex
                      items-center
                      gap-1
                      text-[9px]
                      font-semibold
                      uppercase
                      tracking-[0.12em]
                      text-[var(--text-soft)]
                      transition-colors
                      duration-300
                      group-hover/menu:text-[var(--primary)]
                    "
                  >
                    Buka

                    <ArrowUpRight
                      size={12}
                      className="
                        transition-transform
                        duration-300
                        group-hover/menu:-translate-y-0.5
                        group-hover/menu:translate-x-0.5
                      "
                    />

                  </span>

                </div>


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
                    group-hover/menu:w-2/3
                    group-hover/menu:opacity-60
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

          },
        )}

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

