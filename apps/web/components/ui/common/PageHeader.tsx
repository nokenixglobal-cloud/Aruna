//=============================================
// apps/web/components/ui/common/PageHeader.tsx
//=============================================

"use client";

import React, {
  ReactNode,
  isValidElement,
} from "react";

import { LucideIcon } from "lucide-react";
import clsx from "clsx";
import { useCurrentMenu } from "@/hooks/useCurrentMenu";
import { getIcon } from "@/constants/icons";
import { useTheme } from "@/components/ui/theme";

// =====================================================
// TYPES
// =====================================================

type PageHeaderProps = {
  title?: string;
  subtitle?: string;
  highlight?: string;
  highlightClassName?: string;
  badge?: string;
  icon?: ReactNode | LucideIcon;
  breadcrumb?: ReactNode;
  backButton?: ReactNode;
  actions?: ReactNode;
  centered?: boolean;
  gradient?: boolean;
  bottomBorder?: boolean;
  className?: string;
};

// =====================================================
// COMPONENT
// =====================================================

export default function PageHeader({
  title,
  subtitle,
  highlight,
  highlightClassName,
  badge,
  icon,
  breadcrumb,
  backButton,
  actions,
  centered = false,
  gradient = false,
  bottomBorder = false,
  className,
}: PageHeaderProps) {

  const currentMenu = useCurrentMenu();
  const { palette } = useTheme();
  const resolvedTitle = title ?? currentMenu?.label ?? "Dashboard";
  const resolvedSubtitle = subtitle ?? currentMenu?.description ?? currentMenu?.desc ?? undefined;
  const resolvedIcon = icon ?? getIcon(currentMenu?.icon);

  // ===================================================
  // ICON RENDERER
  // ===================================================

  const renderIcon = () => {

    if (!resolvedIcon) {return null}

    if (
      isValidElement(
        resolvedIcon,
      )
    ) {
      return resolvedIcon;
    }

    const Icon = resolvedIcon as LucideIcon;

    return (
      <Icon
        size={28}
        strokeWidth={2}
      />
    );
  };


  // ===================================================
  // RENDER
  // ===================================================

  return (

    <header
      className={clsx(
        `
          group
          relative
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          text-[var(--fg)]
          shadow-sm
          backdrop-blur-2xl
          transition-all
          duration-500
          hover:shadow-xl
        `,

        gradient
          ? `
            bg-[var(--card)]
          `
          : `
            bg-[var(--card)]
          `,

        bottomBorder &&
          "border-b",

        className,
      )}
    >

      {/* =================================================
          PREMIUM AMBIENT SYSTEM
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          overflow-hidden
        "
      >

        {/* PRIMARY AURA */}

        <div
          className="
            absolute
            -right-32
            -top-32
            h-96
            w-96
            rounded-full
            opacity-[0.14]
            blur-[90px]
            transition-all
            duration-700
            group-hover:scale-110
            group-hover:opacity-[0.20]
          "
          style={{
            background:
              palette.primary,
          }}
        />


        {/* SECONDARY AURA */}

        <div
          className="
            absolute
            -bottom-40
            -left-32
            h-96
            w-96
            rounded-full
            opacity-[0.08]
            blur-[100px]
          "
          style={{
            background:
              palette.secondary,
          }}
        />


        {/* ACCENT AURA */}

        <div
          className="
            absolute
            left-1/2
            top-1/2
            h-72
            w-72
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            opacity-[0.035]
            blur-[100px]
          "
          style={{
            background:
              palette.accent,
          }}
        />


        {/* SUBTLE COLOR WASH */}

        {gradient && (
          <div
            className="
              absolute
              inset-0
              opacity-[0.035]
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
        )}


        {/* TOP EDGE LIGHT */}

        <div
          className="
            absolute
            inset-x-10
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


        {/* MICRO GRID */}

        <div
          className="
            absolute
            inset-0
            opacity-[0.018]
            [background-image:linear-gradient(var(--fg)_1px,transparent_1px),linear-gradient(90deg,var(--fg)_1px,transparent_1px)]
            [background-size:32px_32px]
          "
        />

      </div>


      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className={clsx(
          `
            relative
            px-6
            py-6
            sm:px-7
            sm:py-7
            lg:px-9
            lg:py-8
          `,

          centered
            ? `
              flex
              flex-col
              items-center
              text-center
            `
            : `
              flex
              flex-col
              gap-7
              lg:flex-row
              lg:items-center
              lg:justify-between
            `,
        )}
      >

        {/* =================================================
            LEFT CONTENT
        ================================================= */}

        <div
          className={clsx(
            `
              min-w-0
              flex-1
            `,

            centered &&
              `
                flex
                flex-col
                items-center
              `,
          )}
        >

          {/* =================================================
              BREADCRUMB
          ================================================= */}

          {breadcrumb && (

            <div
              className="
                mb-5
                flex
                items-center
                gap-2
                text-xs
                font-medium
                text-[var(--text-soft)]
              "
            >
              {breadcrumb}
            </div>

          )}


          {/* =================================================
              TITLE ROW
          ================================================= */}

          <div
            className={clsx(
              `
                flex
                items-start
                gap-4
                sm:gap-5
              `,

              centered &&
                "justify-center",
            )}
          >

            {/* =================================================
                BACK BUTTON
            ================================================= */}

            {backButton}


            {/* =================================================
                PREMIUM ICON
            ================================================= */}

            {resolvedIcon && (

              <div
                className="
                  relative
                  flex
                  h-[66px]
                  w-[66px]
                  shrink-0
                  items-center
                  justify-center
                  rounded-[21px]
                  border
                  border-[var(--border-soft)]
                  bg-[var(--brand-primary-soft)]
                  shadow-sm
                  backdrop-blur-2xl
                  transition-all
                  duration-500
                  group-hover:-translate-y-0.5
                  group-hover:shadow-lg
                "
              >

                {/* OUTER AURA */}

                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    -inset-2
                    rounded-[25px]
                    opacity-[0.08]
                    blur-xl
                  "
                  style={{
                    background:
                      palette.primary,
                  }}
                />


                {/* INNER GRADIENT */}

                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    rounded-[21px]
                    opacity-50
                  "
                  style={{
                    background: `
                      linear-gradient(
                        135deg,
                        ${palette.primary}18,
                        transparent 50%,
                        ${palette.accent}12
                      )
                    `,
                  }}
                />


                {/* GLASS HIGHLIGHT */}

                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    rounded-[21px]
                    border
                    border-white/20
                    dark:border-white/10
                  "
                />


                {/* ACCENT RAIL */}

                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    bottom-3
                    left-0
                    top-3
                    w-0.5
                    rounded-r-full
                    opacity-80
                  "
                  style={{
                    background:
                      palette.primary,
                  }}
                />


                {/* TOP HIGHLIGHT */}

                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    left-1/2
                    top-2
                    h-px
                    w-7
                    -translate-x-1/2
                    opacity-60
                  "
                  style={{
                    background:
                      palette.accent,
                  }}
                />


                {/* ICON */}

                <div
                  className="
                    relative
                    z-10
                    flex
                    items-center
                    justify-center
                  "
                  style={{
                    color:
                      palette.primary,
                  }}
                >
                  {renderIcon()}
                </div>

              </div>

            )}


            {/* =================================================
                TITLE AREA
            ================================================= */}

            <div
              className="
                min-w-0
                pt-0.5
              "
            >

              {/* =================================================
                  TITLE + BADGE
              ================================================= */}

              <div
                className={clsx(
                  `
                    flex
                    flex-wrap
                    items-center
                    gap-2.5
                  `,

                  centered &&
                    "justify-center",
                )}
              >

                <h1
                  className="
                    text-2xl
                    font-black
                    leading-[1.05]
                    tracking-[-0.04em]
                    text-[var(--fg)]
                    sm:text-[1.7rem]
                    lg:text-3xl
                  "
                >

                  {resolvedTitle}

                  {highlight && (

                    <span
                      className={clsx(
                        "ml-2 bg-clip-text text-transparent",
                        highlightClassName,
                      )}
                      style={{
                        backgroundImage: `
                          linear-gradient(
                            90deg,
                            ${palette.primary},
                            ${palette.secondary}
                          )
                        `,
                      }}
                    >
                      {highlight}
                    </span>

                  )}

                </h1>


                {/* =================================================
                    BADGE
                ================================================= */}

                {badge && (

                  <span
                    className="
                      inline-flex
                      items-center
                      rounded-full
                      border
                      border-[var(--border-soft)]
                      bg-[var(--brand-primary-soft)]
                      px-3
                      py-1.5
                      text-[9px]
                      font-black
                      uppercase
                      tracking-[0.16em]
                      shadow-sm
                    "
                    style={{
                      color:
                        palette.primary,
                    }}
                  >

                    <span
                      className="
                        mr-2
                        h-1.5
                        w-1.5
                        rounded-full
                      "
                      style={{
                        background:
                          palette.success,
                        boxShadow:
                          `0 0 0 3px ${palette.success}18`,
                      }}
                    />

                    {badge}

                  </span>

                )}

              </div>


              {/* =================================================
                  SUBTITLE
              ================================================= */}

              {resolvedSubtitle && (

                <p
                  className="
                    mt-3
                    max-w-3xl
                    text-[12px]
                    font-medium
                    leading-5
                    text-[var(--text-soft)]
                  "
                >
                  {resolvedSubtitle}
                </p>

              )}

            </div>

          </div>

        </div>


        {/* =================================================
            RIGHT ACTIONS
        ================================================= */}

        {!centered &&
          actions && (

            <div
              className="
                flex
                shrink-0
                flex-wrap
                items-center
                justify-end
                gap-2.5
              "
            >
              {actions}
            </div>

          )}

      </div>


      {/* =================================================
          BOTTOM ACCENT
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

    </header>

  );
}

