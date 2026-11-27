//===============================================
// apps/web/components/public/hero/HeroBanner.tsx
//===============================================

"use client";

import {
  useEffect,
  useRef,
  type ReactNode,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import PublicStage from "@/components/public/layout/PublicStage";
import IconAction from "@/components/ui/buttons/IconAction";

interface MarketplaceHeroSlide {
  id: string;
  image: string;
  image_alt?: string | null;
  title?: string | null;
  subtitle?: string | null;
  button_text?: string | null;
  button_url?: string | null;
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
const API_ORIGIN = (() => {
  try { return new URL(API_URL).origin; } catch { return ""; }
})();

function resolveBannerImage(url: string) {
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/")) return `${API_ORIGIN}${url}`;
  return url;
}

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
  const [marketplaceSlides, setMarketplaceSlides] = useState<MarketplaceHeroSlide[]>([]);
  const banners: MarketplaceHeroSlide[] = image
    ? [{ id: "tenant-banner", image, image_alt: "Banner toko", title: null, subtitle: null }]
    : marketplaceSlides;


  const [active, setActive] =
    useState(0);


  const intervalRef =
    useRef<ReturnType<typeof setInterval> | null>(
      null,
    );


  const router = useRouter();

  useEffect(() => {
    if (image) return;
    let cancelled = false;
    fetch(`${API_URL}/public/system/marketplace/hero-banners`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return [];
        const result = await response.json().catch(() => null);
        const rows = Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : [];
        return rows
          .filter((row: any) => typeof row?.image_url === "string" && row.image_url.trim())
          .map((row: any) => ({ ...row, image: resolveBannerImage(row.image_url.trim()) })) as MarketplaceHeroSlide[];
      })
      .then((rows: MarketplaceHeroSlide[]) => { if (!cancelled) setMarketplaceSlides(rows); })
      .catch(() => { if (!cancelled) setMarketplaceSlides([]); });
    return () => { cancelled = true; };
  }, [image]);


  // =====================================================
  // SLIDER
  // =====================================================

  const next = () => setActive((prev) => (prev + 1) % banners.length);


  const prev = () => setActive((previous) => previous === 0 ? banners.length - 1 : previous - 1);


  useEffect(() => {

    if (!isSlider || banners.length < 2) return;
    intervalRef.current = setInterval(() => setActive((previous) => (previous + 1) % banners.length), 6000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isSlider, banners.length]);

  useEffect(() => { setActive(0); }, [banners.length]);

  if (!image && marketplaceSlides.length === 0) return null;



  return (

    <PublicStage stageClassName="py-3">

      <div
        className="
          relative
          overflow-hidden
          rounded-[32px]
          border
          border-[var(--border-soft)]
          shadow-[0_28px_80px_rgba(0,0,0,0.14)]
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

          {banners.map(
            (slide, index) => (

              <div
                key={index}
                className="
                  relative
                  flex
                  min-w-full
                  items-end
                  h-[260px]
                  md:h-[310px]
                  lg:h-[280px]
                "
              >


                {/* IMAGE */}

                <div
                  className="
                    absolute
                    inset-0
                  "
                >

                  <img
                    src={resolveBannerImage(slide.image)}
                    alt={slide.image_alt || "Banner marketplace"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    loading={index === 0 ? "eager" : "lazy"}
                    className="
                      absolute
                      inset-0
                      object-cover
                      h-full
                      w-full
                    "
                  />

                </div>



                {/* =================================================
                    OVERLAY
                ================================================= */}

                <div
                  className={`
                    absolute
                    inset-0
                    ${
                      isSlider
                        ? "bg-black/20"
                        : "bg-black/45"
                    }
                  `}
                />

                {/* Theme glow */}

                <div
                  className="
                    absolute
                    inset-0
                    opacity-30
                  "
                  style={{
                    background:
                      `
                      linear-gradient(
                        120deg,
                        var(--brand-primary-soft),
                        transparent 60%
                      )
                      `,
                  }}
                />



                {/* =================================================
                    CONTENT
                ================================================= */}

                <div
                  className="
                    relative
                    z-20
                    flex
                    h-full
                    w-full
                    items-end
                    px-8
                    pb-10
                    md:px-12
                  "
                >

                  <div
                    className="
                      max-w-3xl
                    "
                  >

                    {(title ?? slide.title) && (

                      <h1
                        className="
                          text-3xl
                          font-bold
                          leading-tight
                          text-white
                          md:text-5xl
                        "
                      >
                        {title ?? slide.title}
                      </h1>

                    )}


                    {(subtitle ?? slide.subtitle) && (

                      <p
                        className="
                          mt-4
                          text-base
                          leading-relaxed
                          text-white/90
                          md:text-lg
                        "
                      >
                        {subtitle ?? slide.subtitle}
                      </p>

                    )}



                    {/* =================================================
                        ACTION
                    ================================================= */}

                    <div
                      className="
                        mt-8
                        flex
                        flex-wrap
                        gap-4
                      "
                    >
                      {slide.button_text && slide.button_url ? (
                        <a href={slide.button_url} className="
                          rounded-xl
                          px-6
                          py-2.5
                          text-sm
                          font-semibold
                          text-white
                          shadow-lg
                          transition-all
                          hover:-translate-y-0.5
                          active:scale-95
                        "
                        style={{
                          background:
                            "var(--brand-primary)",
                        }}
                      >
                        {slide.button_text}
                      </a>
                      ) : image ? <>
                        <button
                          onClick={() => router.push("/register")}
                          className="rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 active:scale-95"
                          style={{ background: "var(--brand-primary)" }}
                        >Mulai Sekarang</button>
                        <button
                          onClick={() => router.push("/demo")}
                          className="
                          rounded-xl
                          border
                          border-white/40
                          bg-white/10
                          px-6
                          py-2.5
                          text-sm
                          font-semibold
                          text-white
                          backdrop-blur-md
                          transition-all
                          hover:bg-white/20
                          active:scale-95
                        "
                      >
                          Lihat Demo
                        </button>
                      </> : null}

                    </div>


                  </div>


                </div>


              </div>

            ),
          )}

        </div>




        {/* =================================================
            NAVIGATION
        ================================================= */}

        {isSlider && banners.length > 1 && (

          <>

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


          </>

        )}


      </div>


    </PublicStage>

  );
}
