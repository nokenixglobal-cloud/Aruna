//===========================================================
// apps/web/components/public/product/CategoryQuickAccess.tsx
//===========================================================

"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

import PublicStage from "@/components/public/layout/PublicStage";
import IconAction from "@/components/ui/buttons/IconAction";

import { useProductFilter } from "@/contexts/ProductFilterContext";


type Category = {
  id: string;
  name: string;
};


type ProductType = {
  id: string;
  name: string;
  product_category_id: string;
};


type Props = {
  categories?: Category[];
};

const EMPTY_CATEGORIES: Category[] = [];
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/$/, "");

export default function CategoryQuickAccess({ categories: providedCategories }: Props) {
  const initialCategories = providedCategories ?? EMPTY_CATEGORIES;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const trackRef =
    useRef<HTMLDivElement>(null);


  const {
    selectedCategory,
    setSelectedCategory,
    setSelectedType,
  } = useProductFilter();

  const updateCategoryUrl = (category: Category | null, type: ProductType | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (category) {
      params.set("category", category.id);
      params.set("category_nama", category.name);
    } else {
      params.delete("category");
      params.delete("category_nama");
    }
    if (type) {
      params.set("product_type", type.id);
      params.set("product_type_nama", type.name);
    } else {
      params.delete("product_type");
      params.delete("product_type_nama");
    }
    const targetPath = pathname === "/products" || (pathname === "/search" && searchParams.get("q")) ? pathname : "/products";
    const query = params.toString();
    router.push(query ? `${targetPath}?${query}` : targetPath);
  };


  const [
    view,
    setView,
  ] =
    useState<"category" | "type">(
      "category",
    );


  const [
    categories,
    setCategories,
  ] =
    useState<Category[]>(
      initialCategories,
    );

  useEffect(() => {
    if (initialCategories.length > 0) {
      setCategories(initialCategories);
      return;
    }

    let cancelled = false;
    fetch(`${API_URL}/marketplace/categories`, { credentials: "include", cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Kategori marketplace gagal dimuat.");
        return response.json();
      })
      .then((result) => {
        const rows = Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : [];
        if (!cancelled) setCategories(rows);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });

    return () => {
      cancelled = true;
    };
  }, [initialCategories]);


  const [
    types,
    setTypes,
  ] =
    useState<ProductType[]>([]);


  const [
    activeCat,
    setActiveCat,
  ] =
    useState<Category | null>(null);



  // =====================================================
  // SCROLL
  // =====================================================

  const scroll = (
    dir: "left" | "right",
  ) => {

    if (!trackRef.current)
      return;


    const width =
      trackRef.current.clientWidth;


    trackRef.current.scrollBy({
      left:
        dir === "left"
          ? -width
          : width,

      behavior:
        "smooth",
    });
  };



  // =====================================================
  // LOAD TYPES
  // =====================================================

  const loadTypes = (
    cat: Category,
  ) => {

    setActiveCat(cat);

    setSelectedCategory(cat);

    setSelectedType(null);

    updateCategoryUrl(cat, null);

    setView("type");


    fetch(
      `${API_URL}/marketplace/product-types?category_id=${encodeURIComponent(cat.id)}`,
      {
        credentials:
          "include",
      },
    )
      .then((res) =>
        res.json(),
      )
      .then((json) => {

        const raw =
          Array.isArray(json)
            ? json
            : json?.data || [];


        setTypes(raw);

      })
      .catch(() =>
        setTypes([]),
      );
  };



  // =====================================================
  // SYNC SELECTED CATEGORY
  // =====================================================

  useEffect(() => {

    if (!selectedCategory) {

      setView("category");

      setTypes([]);

      setActiveCat(null);

      return;
    }


    setView("type");

    setActiveCat(
      selectedCategory,
    );


    fetch(
      `${API_URL}/marketplace/product-types?category_id=${encodeURIComponent(selectedCategory.id)}`,
      {
        credentials:
          "include",
      },
    )
      .then((res) =>
        res.json(),
      )
      .then((json) => {

        const raw =
          Array.isArray(json)
            ? json
            : json?.data || [];


        setTypes(raw);

      })
      .catch(() =>
        setTypes([]),
      );

  }, [
    selectedCategory,
  ]);



  // =====================================================
  // RENDER
  // =====================================================

  return (

    <PublicStage>

      <div
        className="
          relative
          overflow-hidden
          rounded-[24px]
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          backdrop-blur-xl
        "
      >


        {/* BACKGROUND */}

        <div
          className="
            absolute
            inset-0
            opacity-70
          "
          style={{
            background:
              `
              linear-gradient(
                90deg,
                var(--surface-soft),
                var(--card),
                var(--surface-soft)
              )
              `,
          }}
        />



        {/* CONTENT */}

        <div
          ref={trackRef}
          className="
            relative
            z-10
            flex
            gap-4
            overflow-x-auto
            px-12
            py-3
            scroll-smooth
            no-scrollbar
          "
        >


          {/* CATEGORY */}

          {view === "category" && (

            categories.length === 0 ? (

              <div
                className="
                  px-4
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                Memuat kategori...
              </div>

            ) : (

              categories.map(
                (cat) => (

                  <button
                    key={cat.id}
                    onClick={() =>
                      loadTypes(cat)
                    }
                    className="
                      shrink-0
                      min-w-[170px]
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      px-5
                      py-2
                      text-xs
                      font-semibold
                      tracking-wide
                      text-[var(--fg)]
                      transition-all
                      duration-200
                      hover:-translate-y-0.5
                      hover:border-[var(--brand-primary)]
                      hover:bg-[var(--brand-primary-soft)]
                      hover:shadow-lg
                      active:scale-[0.97]
                    "
                  >
                    {cat.name}

                  </button>

                ),
              )

            )

          )}



          {/* TYPE */}

          {view === "type" && (

            <>

              <button
                onClick={() => {

                  setView("category");

                  setActiveCat(null);

                  setSelectedCategory(null);

                  setSelectedType(null);

                  updateCategoryUrl(null, null);

                }}
                className="
                  shrink-0
                  min-w-[150px]
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-4
                  py-2
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                  transition-all
                  hover:bg-[var(--brand-primary-soft)]
                "
              >
                ← Kembali
              </button>



              {types.length === 0 ? (

                <div
                  className="
                    px-4
                    text-sm
                    text-[var(--text-soft)]
                  "
                >
                  Tidak ada jenis produk
                </div>

              ) : (

                types.map(
                  (t) => (

                    <button
                      key={t.id}
                      onClick={() => {
                        setSelectedType(t);
                        if (activeCat) updateCategoryUrl(activeCat, t);
                      }}
                      className="
                        shrink-0
                        min-w-[170px]
                        rounded-xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--card)]
                        px-5
                        py-2
                        text-xs
                        font-semibold
                        tracking-wide
                        text-[var(--fg)]
                        transition-all
                        duration-200
                        hover:-translate-y-0.5
                        hover:border-[var(--brand-primary)]
                        hover:bg-[var(--brand-primary-soft)]
                        hover:shadow-lg
                        active:scale-[0.97]
                      "
                    >
                      {t.name}

                    </button>

                  ),
                )

              )}

            </>

          )}

        </div>



        {/* LEFT */}

        <IconAction
          variant="back"
          style="overlay"
          size="sm"
          onClick={() =>
            scroll("left")
          }
          className="
            absolute
            left-3
            top-1/2
            z-30
            -translate-y-1/2
          "
        />



        {/* RIGHT */}

        <IconAction
          variant="next"
          style="overlay"
          size="sm"
          onClick={() =>
            scroll("right")
          }
          className="
            absolute
            right-3
            top-1/2
            z-30
            -translate-y-1/2
          "
        />


      </div>

    </PublicStage>

  );
}
