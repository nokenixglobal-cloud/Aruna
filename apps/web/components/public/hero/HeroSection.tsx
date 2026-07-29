//=========================================================
// D:\aruna\apps\web\components\public\hero\HeroSection.tsx
//=========================================================

//=========================================================
// D:\aruna\apps\web\components\public\hero\HeroSection.tsx
//=========================================================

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
  { image: "/hero/Heero_events1.svg" },
  { image: "/hero/Heero_events2.svg" },
  { image: "/hero/Heero_events3.svg" },
];

export default function HeroSection({ align = "left", children }: HeroSectionProps) {
  const isCenter = align === "center";
  const [active, setActive] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const next = () => setActive((p) => (p + 1) % SLIDES.length);
  const prev = () => setActive((p) => (p === 0 ? SLIDES.length - 1 : p - 1));

  useEffect(() => {
    intervalRef.current = setInterval(next, 6000);
    return () => intervalRef.current && clearInterval(intervalRef.current);
  }, []);

  return (
    <PublicStage>
      <div className="relative overflow-hidden rounded-[32px] shadow-[0_28px_80px_rgba(0,0,0,0.14)]">

        {/* SLIDER */}
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {SLIDES.map((s, i) => (
            <div
              key={i}
              className="min-w-full relative h-[300px] md:h-[360px] lg:h-[320px] flex items-end"
            >
              {/* BACKGROUND */}
              <div className="absolute inset-0">
                <img
                  src={s.image}
                  alt="event banner"
                  className="w-full h-full object-cover"
                  draggable={false}
                />
              </div>

              {/* OVERLAY — disamakan dengan HeroBanner */}
              <div className="absolute inset-0 bg-black/10" />

              {/* ACTION AREA */}
              {children && (
                <div
                  className={clsx(
                    "relative z-20 h-full flex items-end pb-12 pl-12",
                    isCenter && "justify-center w-full pl-0"
                  )}
                >
                  <div className="flex gap-4 flex-wrap">
                    {children}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* NAVIGATION */}
        <IconAction
          variant="back"
          style="overlay"
          size="sm"
          onClick={prev}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-30"
        />
        <IconAction
          variant="next"
          style="overlay"
          size="sm"
          onClick={next}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-30"
        />
      </div>
    </PublicStage>
  );
}
