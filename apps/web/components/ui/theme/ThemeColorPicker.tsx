"use client";

//=====================================================
// apps/web/components/ui/theme/ThemeColorPicker.tsx
//=====================================================

import {
  Check,
  Palette,
  RotateCcw,
} from "lucide-react";

import { useTheme } from "./ThemeProvider";
import { THEMES } from "./themes";
import type { ThemeColor } from "./theme-types";

const COLORS =
  Object.keys(THEMES) as ThemeColor[];


/* =====================================================
   COLOR LABEL
===================================================== */

const COLOR_LABELS: Record<
  ThemeColor,
  string
> = {
  blue: "Blue",
  cyan: "Cyan",
  emerald: "Emerald",
  green: "Green",
  purple: "Purple",
  indigo: "Indigo",
  orange: "Orange",
  amber: "Amber",
  rose: "Rose",
  red: "Red",
};


/* =====================================================
   COMPONENT
===================================================== */

export default function ThemeColorPicker() {

  const {
    color,
    setColor,
    customPalette,
    resetCustomPalette,
  } = useTheme();


  const customActive =
    Boolean(customPalette);


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <div className="space-y-4">


      {/* =================================================
          HEADER
      ================================================= */}

      <div className="flex items-center gap-3">

        <div
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
          "
          style={{
            color:
              "var(--primary)",
          }}
        >
          <Palette size={16} />
        </div>


        <div>

          <p
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Warna Tampilan
          </p>

          <p
            className="
              mt-0.5
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            Pilih warna utama aplikasi
          </p>

        </div>

      </div>


      {/* =================================================
          PRESET COLORS
      ================================================= */}

      <div>

        <p
          className="
            mb-3
            text-[10px]
            font-semibold
            uppercase
            tracking-[0.15em]
            text-[var(--text-soft)]
          "
        >
          Warna Preset
        </p>


        <div
          className="
            grid
            grid-cols-5
            gap-3
          "
        >

          {COLORS.map((item) => {

            const palette =
              THEMES[item];

            const active =
              !customActive &&
              color === item;


            return (

              <button
                key={item}
                type="button"
                title={
                  COLOR_LABELS[item]
                }
                aria-label={
                  `Pilih warna ${COLOR_LABELS[item]}`
                }
                aria-pressed={active}
                onClick={() =>
                  setColor(item)
                }
                className="
                  group
                  relative
                  flex
                  flex-col
                  items-center
                  gap-2
                  rounded-2xl
                  p-1.5
                  transition-all
                  duration-200
                  hover:-translate-y-0.5
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[var(--primary)]
                  focus-visible:ring-offset-2
                  focus-visible:ring-offset-[var(--card)]
                "
              >

                {/* =====================================
                    SWATCH
                ===================================== */}

                <span
                  className={`
                    relative
                    flex
                    h-11
                    w-11
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    transition-all
                    duration-300

                    ${
                      active
                        ? `
                          scale-105
                          border-white
                          shadow-[0_0_0_2px_rgba(255,255,255,0.15),0_8px_25px_rgba(0,0,0,0.18)]
                        `
                        : `
                          border-black/10
                          dark:border-white/10
                          group-hover:scale-105
                        `
                    }
                  `}
                  style={{
                    background:
                      `linear-gradient(
                        135deg,
                        ${palette.primary},
                        ${palette.secondary}
                      )`,
                  }}
                >

                  {/* Highlight */}

                  <span
                    className="
                      pointer-events-none
                      absolute
                      inset-0
                      rounded-2xl
                      bg-gradient-to-br
                      from-white/25
                      to-transparent
                    "
                  />


                  {/* Active */}

                  {active && (

                    <span
                      className="
                        relative
                        z-10
                        flex
                        h-6
                        w-6
                        items-center
                        justify-center
                        rounded-full
                        bg-white/20
                        backdrop-blur-sm
                      "
                    >

                      <Check
                        size={14}
                        strokeWidth={3}
                        className="text-white"
                      />

                    </span>

                  )}

                </span>


                {/* Label */}

                <span
                  className={`
                    text-[9px]
                    font-medium
                    transition-colors
                    ${
                      active
                        ? "text-[var(--fg)]"
                        : "text-[var(--text-soft)]"
                    }
                  `}
                >
                  {COLOR_LABELS[item]}
                </span>

              </button>

            );

          })}

        </div>

      </div>


      {/* =================================================
          CUSTOM COLOR
      ================================================= */}

      {customActive && customPalette && (

        <div
          className="
            rounded-2xl
            border
            border-[var(--primary)]
            bg-[var(--brand-primary-soft)]
            p-4
          "
        >

          <div className="flex items-center justify-between gap-3">

            <div className="flex items-center gap-3">

              <span
                className="
                  h-9
                  w-9
                  rounded-xl
                  border
                  border-white/20
                  shadow-sm
                "
                style={{
                  background:
                    `linear-gradient(
                      135deg,
                      ${customPalette.primary},
                      ${customPalette.secondary}
                    )`,
                }}
              />

              <div>

                <p
                  className="
                    text-[10px]
                    uppercase
                    tracking-[0.15em]
                    text-[var(--text-soft)]
                  "
                >
                  Custom
                </p>

                <p
                  className="
                    mt-0.5
                    text-xs
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Warna Custom Aktif
                </p>

              </div>

            </div>


            <button
              type="button"
              onClick={resetCustomPalette}
              title="Gunakan kembali warna preset"
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                text-[var(--text-soft)]
                transition
                hover:text-[var(--primary)]
                hover:border-[var(--primary)]
              "
            >
              <RotateCcw size={14} />
            </button>

          </div>


          {/* Custom Color Values */}

          <div
            className="
              mt-3
              grid
              grid-cols-3
              gap-2
            "
          >

            {[
              {
                label: "Primary",
                value:
                  customPalette.primary,
              },
              {
                label: "Secondary",
                value:
                  customPalette.secondary,
              },
              {
                label: "Accent",
                value:
                  customPalette.accent,
              },
            ].map((item) => (

              <div
                key={item.label}
                className="
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--card)]
                  px-2
                  py-2
                "
              >

                <p
                  className="
                    text-[8px]
                    uppercase
                    tracking-wider
                    text-[var(--text-soft)]
                  "
                >
                  {item.label}
                </p>

                <p
                  className="
                    mt-1
                    font-mono
                    text-[9px]
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  {item.value}
                </p>

              </div>

            ))}

          </div>

        </div>

      )}


      {/* =================================================
          CURRENT COLOR
      ================================================= */}

      {!customActive && (

        <div
          className="
            flex
            items-center
            justify-between
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-3
          "
        >

          <div className="flex items-center gap-3">

            <span
              className="
                h-3
                w-3
                rounded-full
                shadow-sm
              "
              style={{
                background:
                  THEMES[color].primary,
              }}
            />

            <div>

              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.15em]
                  text-[var(--text-soft)]
                "
              >
                Warna aktif
              </p>

              <p
                className="
                  mt-0.5
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {COLOR_LABELS[color]}
              </p>

            </div>

          </div>


          <span
            className="
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              px-2.5
              py-1
              font-mono
              text-[9px]
              text-[var(--text-soft)]
            "
          >
            {THEMES[color].primary}
          </span>

        </div>

      )}

    </div>

  );
}