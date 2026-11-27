//================================================
// apps/web/components/public/hero/HeroSection.tsx
//================================================

"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

import PublicStage from "@/components/public/layout/PublicStage";
import IconAction from "@/components/ui/buttons/IconAction";

interface HeroSectionProps {
  align?: "left" | "center";
  children?: React.ReactNode;
}

const SLIDES = [
  {image: "/hero/Heero_events1.svg"},
  {image: "/hero/Heero_events2.svg"},
  {image: "/hero/Heero_events3.svg"},
];


export default function HeroSection({
  align = "left",
  children,
}: HeroSectionProps) {

  const isCenter =
    align === "center";

  const [active, setActive] =
    useState(0);

  const intervalRef =
    useRef<NodeJS.Timeout | null>(null);


  // =====================================================
  // SLIDER
  // =====================================================

  const next = () =>
    setActive(
      (prev) =>
        (prev + 1) %
        SLIDES.length,
    );


  const prev = () =>
    setActive(
      (prev) =>
        prev === 0
          ? SLIDES.length - 1
          : prev - 1,
    );


  useEffect(() => {

    intervalRef.current =
      setInterval(
        next,
        6000,
      );


    return () => {

      if (intervalRef.current) {
        clearInterval(
          intervalRef.current,
        );
      }

    };

  }, []);



  return (

    <PublicStage>

      <div
        className="
          relative
          overflow-hidden
          rounded-[32px]
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-[0_28px_80px_rgba(0,0,0,0.12)]
          transition-all
          duration-300
        "
      >


        {/* =================================================
            SLIDER
        ================================================= */}

        <div
          className="
            flex
            transition-transform
            duration-700
            ease-out
          "
          style={{
            transform:
              `translateX(-${active * 100}%)`,
          }}
        >

          {SLIDES.map(
            (slide, index) => (

              <div
                key={index}
                className="
                  relative
                  flex
                  min-w-full
                  h-[260px]
                  items-end
                  md:h-[310px]
                  lg:h-[280px]
                "
              >


                {/* ==========================================
                    IMAGE
                ========================================== */}

                <div
                  className="
                    absolute
                    inset-0
                  "
                >

                  <img
                    src={slide.image}
                    alt="event banner"
                    className="
                      h-full
                      w-full
                      object-cover
                    "
                    draggable={false}
                  />

                </div>



                {/* ==========================================
                    THEME OVERLAY
                ========================================== */}

                <div
                  className="
                    absolute
                    inset-0
                    bg-gradient-to-t
                    from-black/40
                    via-black/10
                    to-transparent
                  "
                />


                {/* Theme color glow */}

                <div
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    opacity-20
                    mix-blend-overlay
                  "
                  style={{
                    background:
                      `
                      linear-gradient(
                        135deg,
                        var(--brand-primary),
                        transparent
                      )
                      `,
                  }}
                />



                {/* ==========================================
                    ACTION AREA
                ========================================== */}

                {children && (

                  <div
                    className={clsx(
                      `
                      relative
                      z-20
                      flex
                      h-full
                      items-end
                      pb-12
                      pl-12
                      `,
                      isCenter &&
                      `
                      w-full
                      justify-center
                      pl-0
                      `,
                    )}
                  >

                    <div
                      className="
                        flex
                        flex-wrap
                        gap-4
                      "
                    >

                      {children}

                    </div>

                  </div>

                )}


              </div>

            ),
          )}

        </div>




        {/* =================================================
            NAVIGATION
        ================================================= */}


        <IconAction
          variant="back"
          style="overlay"
          size="sm"
          onClick={prev}
          className="
            absolute
            left-3
            top-1/2
            z-30
            -translate-y-1/2
          "
        />


        <IconAction
          variant="next"
          style="overlay"
          size="sm"
          onClick={next}
          className="
            absolute
            right-3
            top-1/2
            z-30
            -translate-y-1/2
          "
        />


        {/* =================================================
            DOT INDICATOR
        ================================================= */}

        <div
          className="
            absolute
            bottom-5
            left-1/2
            z-30
            flex
            -translate-x-1/2
            gap-2
          "
        >

          {SLIDES.map(
            (_, index) => (

              <button
                key={index}
                type="button"
                onClick={() =>
                  setActive(index)
                }
                className="
                  h-1.5
                  rounded-full
                  transition-all
                  duration-300
                "
                style={{
                  width:
                    active === index
                      ? "28px"
                      : "8px",

                  background:
                    active === index
                      ? "var(--brand-primary)"
                      : "rgba(255,255,255,0.5)",
                }}
              />

            ),
          )}

        </div>


      </div>

    </PublicStage>

  );
}
