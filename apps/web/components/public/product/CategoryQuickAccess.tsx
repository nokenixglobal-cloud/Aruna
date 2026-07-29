//====================================================================
// D:\aruna\apps\web\components\public\product\CategoryQuickAccess.tsx
//====================================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import PublicStage from "@/components/public/layout/PublicStage";
import IconAction from "@/components/ui/buttons/IconAction";
import { useProductFilter } from "@/contexts/ProductFilterContext";

type Category = { id: string; name: string };
type ProductType = {
  id: string;
  name: string;
  product_category_id: string;
};

type Props = {
  categories?: Category[];
};

export default function CategoryQuickAccess({
  categories: initialCategories = [],
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);

  const { selectedCategory, setSelectedCategory, setSelectedType } = useProductFilter();

  const [view, setView] = useState<"category" | "type">("category");
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [types, setTypes] = useState<ProductType[]>([]);
  const [activeCat, setActiveCat] = useState<Category | null>(null);

  const scroll = (dir: "left" | "right") => {
    if (!trackRef.current) return;
    const width = trackRef.current.clientWidth;
    trackRef.current.scrollBy({
      left: dir === "left" ? -width : width,
      behavior: "smooth",
    });
  };

  // LOAD TYPES
  const loadTypes = (cat: Category) => {
    setActiveCat(cat);
    setSelectedCategory(cat);   // 🔥 sinkron header
    setSelectedType(null);
    setView("type");

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/marketplace/product-types`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((json) => {
        const raw = Array.isArray(json) ? json : json?.data || [];
        const filtered = raw.filter(
          (t: ProductType) => String(t.product_category_id) === String(cat.id)
        );
        setTypes(filtered);
      })
      .catch(() => setTypes([]));
  };

  useEffect(() => {
    if (!selectedCategory) {
      setView("category");
      setTypes([]);
      setActiveCat(null);
      return;
    }

    setView("type");
    setActiveCat(selectedCategory);

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/marketplace/product-types`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((json) => {
        const raw = Array.isArray(json) ? json : json?.data || [];
        const filtered = raw.filter(
          (t: ProductType) =>
            String(t.product_category_id) === String(selectedCategory.id)
        );
        setTypes(filtered);
      })
      .catch(() => setTypes([]));
  }, [selectedCategory]);


  return (
    <PublicStage>
      <div className="relative overflow-hidden rounded-[24px] bg-white/5 dark:bg-neutral-900/5 backdrop-blur-sm">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-100/60 via-white/60 to-slate-100/60 dark:from-slate-900/60 dark:via-slate-950/60 dark:to-slate-900/60" />

        <div
          ref={trackRef}
          className="relative z-10 flex gap-4 px-12 py-3 overflow-x-auto scroll-smooth no-scrollbar"
        >
          {view === "category" &&
            (categories.length === 0 ? (
              <div className="text-sm text-slate-400 px-4">
                Memuat kategori...
              </div>
            ) : (
              categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => loadTypes(cat)}
                  className={cn(`
                    shrink-0 min-w-[170px]
                    rounded-xl px-5 py-2
                    text-xs font-semibold tracking-wide
                    text-slate-800 dark:text-slate-100
                    bg-white/95 dark:bg-slate-900/95
                    border border-black/5 dark:border-white/10
                    hover:-translate-y-0.5
                    hover:shadow-[0_12px_36px_rgba(0,0,0,0.16)]
                    active:scale-[0.97]
                    transition-all duration-200
                  `)}
                >
                  {cat.name}
                </button>
              ))
            ))}

          {view === "type" && (
            <>
              <button
                onClick={() => {
                  setView("category");
                  setActiveCat(null);
                  setSelectedCategory(null);
                  setSelectedType(null);
                }}
                className="shrink-0 min-w-[150px] rounded-xl px-4 py-2 text-xs font-semibold bg-slate-200 dark:bg-slate-700"
              >
                ← Kembali
              </button>

              {types.length === 0 ? (
                <div className="text-sm text-slate-400 px-4">
                  Tidak ada jenis produk
                </div>
              ) : (
                types.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedType(t)}  // 🔥 sinkron header
                    className={cn(`
                      shrink-0 min-w-[170px]
                      rounded-xl px-5 py-2
                      text-xs font-semibold tracking-wide
                      text-slate-800 dark:text-slate-100
                      bg-white/95 dark:bg-slate-900/95
                      border border-black/5 dark:border-white/10
                      hover:-translate-y-0.5
                      hover:shadow-[0_12px_36px_rgba(0,0,0,0.16)]
                      active:scale-[0.97]
                      transition-all duration-200
                    `)}
                  >
                    {t.name}
                  </button>
                ))
              )}
            </>
          )}
        </div>

        <IconAction
          variant="back"
          style="overlay"
          size="sm"
          onClick={() => scroll("left")}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-30"
        />

        <IconAction
          variant="next"
          style="overlay"
          size="sm"
          onClick={() => scroll("right")}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-30"
        />
      </div>
    </PublicStage>
  );
}
