//===============================================
// apps\web\components\public\hero\HeroBanner.tsx
//===============================================

"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import PublicStage from "@/components/public/layout/PublicStage";
import IconAction from "@/components/ui/buttons/IconAction";

const SLIDES = [
  { image: "/hero/hero-business.svg" },
  { image: "/hero/hero-dashboard.svg" },
  { image: "/hero/hero-scale.svg" },
];

interface HeroBannerProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  image?: string;
}

export default function HeroBanner({
  title,
  subtitle,
  image,
}: HeroBannerProps) {
  const isSlider = !image;

  const banners = image
    ? [{ image }]
    : SLIDES;

  const [active, setActive] = useState(0);

  const intervalRef =
    useRef<ReturnType<typeof setInterval> | null>(null);

  const router = useRouter();

  const next = () =>
    setActive((p) => (p + 1) % banners.length);

  const prev = () =>
    setActive((p) =>
      p === 0
        ? banners.length - 1
        : p - 1
    );

  useEffect(() => {
    if (!isSlider) return;

    intervalRef.current = setInterval(next, 6000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isSlider]);

  return (
    <PublicStage>
      <div className="relative overflow-hidden rounded-[32px] shadow-[0_28px_80px_rgba(0,0,0,0.14)]">

        {/* SLIDER */}
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{
            transform: `translateX(-${active * 100}%)`,
          }}
        >
          {banners.map((s, i) => (
            <div
              key={i}
              className="relative flex items-end min-w-full h-[300px] md:h-[360px] lg:h-[320px]"
            >
              {/* BACKGROUND */}
              <div className="absolute inset-0">
                <Image
                  src={s.image}
                  alt="Banner"
                  fill
                  priority={i === 0}
                  className="object-cover"
                />
              </div>

              {/* OVERLAY */}
              <div
                className={`absolute inset-0 ${
                  isSlider
                    ? "bg-black/10"
                    : "bg-black/40"
                }`}
              />

              {/* CONTENT */}
              <div className="relative z-20 flex items-end w-full h-full px-8 pb-10 md:px-12">

                <div className="max-w-3xl">

                  {title && (
                    <h1 className="text-3xl font-bold leading-tight text-white md:text-5xl">
                      {title}
                    </h1>
                  )}

                  {subtitle && (
                    <p className="mt-4 text-base leading-relaxed text-white/90 md:text-lg">
                      {subtitle}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-4 mt-8">

                    <button
                      onClick={() =>
                        router.push("/register")
                      }
                      className="px-6 py-2.5 rounded-lg font-semibold text-sm bg-white text-slate-900 shadow-lg transition hover:scale-105 active:scale-95"
                    >
                      Mulai Sekarang
                    </button>

                    <button
                      onClick={() =>
                        router.push("/demo")
                      }
                      className="px-6 py-2.5 rounded-lg font-semibold text-sm border border-white/40 text-white transition hover:bg-white/10 active:scale-95"
                    >
                      Lihat Demo
                    </button>

                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* NAVIGATION */}
        {isSlider && (
          <>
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
          </>
        )}
      </div>
    </PublicStage>
  );
}