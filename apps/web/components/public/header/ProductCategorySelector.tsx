//======================================================================
// D:\aruna\apps\web\components\public\header\ProductCategorySelector.tsx
//======================================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Layers } from "lucide-react";
import { useProductFilter } from "@/contexts/ProductFilterContext";

type Category = { id: string; name: string };
type ProductType = { id: string; name: string };

export default function ProductCategorySelector() {
  const { selectedCategory, selectedType, setSelectedCategory, setSelectedType } = useProductFilter();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [typePosTop, setTypePosTop] = useState(0);

  const [categories, setCategories] = useState<Category[]>([]);
  const [types, setTypes] = useState<ProductType[]>([]);
  const [activeCat, setActiveCat] = useState<Category | null>(null);
  const [loadingTypes, setLoadingTypes] = useState(false);

  const triggerRef = useRef<HTMLDivElement>(null);
  const closeTimeout = useRef<NodeJS.Timeout | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 8, left: rect.left });
  }, [open]);

  // FETCH CATEGORY
  useEffect(() => {
    if (!open) return;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/marketplace/categories`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((json) => {
        const raw = Array.isArray(json) ? json : json?.data || [];
        setCategories(raw);
      })
      .catch(() => setCategories([]));
  }, [open]);

  const handleCategoryHover = (cat: Category, e: React.MouseEvent<HTMLDivElement>) => {
    if (activeCat?.id === cat.id) return;

    const rect = e.currentTarget.getBoundingClientRect();
    setTypePosTop(rect.top);

    setActiveCat(cat);
    setLoadingTypes(true);
    setTypes([]);

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/marketplace/product-types`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((json) => {
        const raw = Array.isArray(json) ? json : json?.data || [];
        const filtered = raw.filter(
          (t: any) => String(t.product_category_id) === String(cat.id)
        );
        setTypes(filtered);
      })
      .finally(() => setLoadingTypes(false));
  };

  const label = selectedType?.name || selectedCategory?.name || "Kategori";

  return (
    <div
      ref={triggerRef}
      className="relative z-50"
      onMouseEnter={() => {
        if (closeTimeout.current) clearTimeout(closeTimeout.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        closeTimeout.current = setTimeout(() => setOpen(false), 120);
      }}
    >
      <button className="group flex items-center gap-2 px-3 py-1.5 rounded-xl
        hover:bg-emerald-50 dark:hover:bg-emerald-900/20
        transition text-sm font-semibold">
        <Layers
          size={16}
          className="text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition"
        />
        <span className="text-gray-800 dark:text-white">{label}</span>
        <span className="text-xs text-gray-400 group-hover:text-emerald-600 transition">▾</span>
      </button>

      {mounted && open &&
        createPortal(
          <div
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[999999]"
            onMouseEnter={() => closeTimeout.current && clearTimeout(closeTimeout.current)}
            onMouseLeave={() => closeTimeout.current = setTimeout(() => setOpen(false), 120)}
          >
            <div className="relative">

              {/* CATEGORY PANEL */}
              <div className="absolute left-0 top-0 w-56 max-h-[45vh] overflow-y-auto
                bg-white dark:bg-neutral-900
                text-gray-900 dark:text-white
                border border-gray-300 dark:border-neutral-700
                rounded-xl shadow-2xl py-2">

                <div
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedType(null);
                    setActiveCat(null);
                    setTypes([]);
                    setOpen(false);
                  }}
                  className="px-4 py-2 text-sm cursor-pointer font-semibold text-emerald-600 hover:bg-gray-100 dark:hover:bg-neutral-800"
                >
                  🛍 Semua Kategori
                </div>

                {categories.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-gray-400">Memuat kategori...</div>
                ) : (
                  categories.map((cat) => (
                    <div
                      key={cat.id}
                      onMouseEnter={(e) => handleCategoryHover(cat, e)}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setSelectedType(null);
                        setOpen(false);
                      }}
                      className={`px-4 py-2 text-sm cursor-pointer
                        ${selectedCategory?.id === cat.id
                          ? "bg-emerald-100 dark:bg-emerald-700/30 text-emerald-700 dark:text-emerald-300"
                          : "hover:bg-gray-100 dark:hover:bg-neutral-800"}`}
                    >
                      {cat.name}
                    </div>
                  ))
                )}
              </div>

              {/* TYPE PANEL */}
              {activeCat && (
                <div
                  style={{ top: typePosTop - pos.top }}
                  className="absolute left-[220px] w-64 max-h-[45vh] overflow-y-auto
                  bg-white dark:bg-neutral-900
                  text-gray-900 dark:text-white
                  border border-gray-300 dark:border-neutral-700
                  rounded-xl shadow-2xl py-2"
                >
                  {loadingTypes ? (
                    <div className="px-4 py-6 text-sm text-gray-400">Memuat jenis produk...</div>
                  ) : types.length === 0 ? (
                    <div className="px-4 py-6 text-sm text-gray-400">Tidak ada jenis produk</div>
                  ) : (
                    types.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => {
                          setSelectedCategory(activeCat);
                          setSelectedType(t);
                          setOpen(false);
                        }}
                        className={`px-4 py-2 text-sm cursor-pointer
                          ${selectedType?.id === t.id
                            ? "bg-emerald-100 dark:bg-emerald-700/30 text-emerald-700 dark:text-emerald-300"
                            : "hover:bg-gray-100 dark:hover:bg-neutral-800"}`}
                      >
                        {t.name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
