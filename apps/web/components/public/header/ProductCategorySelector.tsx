//==============================================================
// apps/web/components/public/header/ProductCategorySelector.tsx
//==============================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Layers, ChevronDown } from "lucide-react";

import { useOptionalProductFilter } from "@/contexts/ProductFilterContext";

type Category = {
  id: string;
  name: string;
};

type ProductType = {
  id: string;
  name: string;
};

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/$/, "");

export default function ProductCategorySelector() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const productFilter = useOptionalProductFilter();
  const selectedCategory = productFilter?.selectedCategory ?? null;
  const selectedType = productFilter?.selectedType ?? null;
  const setSelectedCategory = productFilter?.setSelectedCategory ?? (() => undefined);
  const setSelectedType = productFilter?.setSelectedType ?? (() => undefined);

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [typePosTop, setTypePosTop] = useState(0);

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [types, setTypes] =
    useState<ProductType[]>([]);

  const [activeCat, setActiveCat] =
    useState<Category | null>(null);

  const [loadingTypes, setLoadingTypes] =
    useState(false);

  const triggerRef =
    useRef<HTMLDivElement>(null);

  const closeTimeout =
    useRef<NodeJS.Timeout | null>(null);

  const [pos, setPos] =
    useState({
      top: 0,
      left: 0,
    });

  // =====================================================
  // MOUNT
  // =====================================================

  useEffect(() => {
    setMounted(true);

    return () => {
      if (closeTimeout.current) {
        clearTimeout(
          closeTimeout.current,
        );
      }
    };
  }, []);

  // =====================================================
  // POSITION
  // =====================================================

  useEffect(() => {
    if (
      !open ||
      !triggerRef.current
    ) {
      return;
    }

    const updatePosition = () => {
      if (!triggerRef.current) {
        return;
      }

      const rect =
        triggerRef.current
          .getBoundingClientRect();

      setPos({
        top: rect.bottom + 8,
        left: rect.left,
      });
    };

    updatePosition();

    window.addEventListener(
      "resize",
      updatePosition,
    );

    window.addEventListener(
      "scroll",
      updatePosition,
      true,
    );

    return () => {
      window.removeEventListener(
        "resize",
        updatePosition,
      );

      window.removeEventListener(
        "scroll",
        updatePosition,
        true,
      );
    };
  }, [open]);

  // =====================================================
  // FETCH CATEGORIES
  // =====================================================

  useEffect(() => {
    if (!open) {
      return;
    }

    let mounted = true;

    fetch(
      `${API_URL}/marketplace/categories`,
      {
        credentials: "include",
      },
    )
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            "Failed to load categories.",
          );
        }

        return res.json();
      })
      .then((json) => {
        if (!mounted) {
          return;
        }

        const raw =
          Array.isArray(json)
            ? json
            : Array.isArray(json?.data)
              ? json.data
              : [];

        setCategories(raw);
      })
      .catch(() => {
        if (mounted) {
          setCategories([]);
        }
      });

    return () => {
      mounted = false;
    };
  }, [open]);

  // =====================================================
  // CATEGORY HOVER
  // =====================================================

  const handleCategoryHover = (
    cat: Category,
    e: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (
      activeCat?.id === cat.id
    ) {
      return;
    }

    const rect =
      e.currentTarget
        .getBoundingClientRect();

    setTypePosTop(
      rect.top,
    );

    setActiveCat(cat);
    setLoadingTypes(true);
    setTypes([]);

    fetch(
      `${API_URL}/marketplace/product-types?category_id=${encodeURIComponent(cat.id)}`,
      {
        credentials: "include",
      },
    )
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            "Failed to load product types.",
          );
        }

        return res.json();
      })
      .then((json) => {
        const raw =
          Array.isArray(json)
            ? json
            : Array.isArray(json?.data)
              ? json.data
              : [];

        setTypes(raw);
      })
      .catch(() => {
        setTypes([]);
      })
      .finally(() => {
        setLoadingTypes(false);
      });
  };

  // =====================================================
  // CLOSE
  // =====================================================

  const scheduleClose = () => {
    if (closeTimeout.current) {
      clearTimeout(
        closeTimeout.current,
      );
    }

    closeTimeout.current =
      setTimeout(() => {
        setOpen(false);
        setActiveCat(null);
        setTypes([]);
      }, 120);
  };

  const cancelClose = () => {
    if (closeTimeout.current) {
      clearTimeout(
        closeTimeout.current,
      );

      closeTimeout.current = null;
    }
  };

  // =====================================================
  // LABEL
  // =====================================================

  const label =
    selectedType?.name ||
    selectedCategory?.name ||
    searchParams.get("product_type_nama") ||
    searchParams.get("category_nama") ||
    "Kategori";

  const updateProductFilters = (category: Category | null, type: ProductType | null) => {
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
    const isProductPage = pathname === "/products" || (pathname === "/search" && Boolean(searchParams.get("q")));
    const targetPath = isProductPage ? pathname : "/products";
    const query = params.toString();
    router.push(query ? `${targetPath}?${query}` : targetPath);
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      ref={triggerRef}
      className="relative z-50"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >

      {/* =================================================
          TRIGGER
      ================================================= */}

      <button
        type="button"
        className="
          group
          flex
          items-center
          gap-2
          rounded-xl
          px-3
          py-1.5
          text-sm
          font-semibold
          text-[var(--fg)]
          transition-all
          duration-200
          hover:bg-[var(--brand-primary-soft)]
          hover:text-[var(--brand-primary)]
        "
        aria-haspopup="menu"
        aria-expanded={open}
      >

        <Layers
          size={16}
          className="
            text-[var(--brand-primary)]
            transition-transform
            duration-200
            group-hover:scale-110
          "
        />

        <span className="truncate">
          {label}
        </span>

        <ChevronDown
          size={14}
          className="
            text-[var(--text-soft)]
            transition-transform
            duration-200
            group-hover:text-[var(--brand-primary)]
          "
        />

      </button>


      {/* =================================================
          PORTAL
      ================================================= */}

      {mounted &&
        open &&
        createPortal(
          <div
            style={{
              top: pos.top,
              left: pos.left,
            }}
            className="
              fixed
              z-[999999]
            "
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >

            <div
              className="
                relative
              "
            >

              {/* =========================================
                  CATEGORY PANEL
              ========================================= */}

              <div
                className="
                  absolute
                  left-0
                  top-0
                  w-56
                  max-h-[45vh]
                  overflow-y-auto
                  overflow-x-hidden
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--card)]
                  py-2
                  text-[var(--fg)]
                  shadow-2xl
                  backdrop-blur-2xl
                "
              >

                {/* ALL */}

                <div
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedType(null);
                    setActiveCat(null);
                    setTypes([]);
                    setOpen(false);
                    updateProductFilters(null, null);
                  }}
                  className="
                    mx-1
                    cursor-pointer
                    rounded-xl
                    px-4
                    py-2.5
                    text-sm
                    font-semibold
                    text-[var(--brand-primary)]
                    transition-colors
                    hover:bg-[var(--brand-primary-soft)]
                  "
                >
                  <span className="mr-2">
                    🛍
                  </span>

                  Semua Kategori
                </div>


                {/* CATEGORY LIST */}

                {categories.length === 0 ? (

                  <div
                    className="
                      px-4
                      py-6
                      text-sm
                      text-[var(--text-soft)]
                    "
                  >
                    Memuat kategori...
                  </div>

                ) : (

                  categories.map(
                    (cat) => {

                      const active =
                        selectedCategory?.id ===
                        cat.id;

                      return (
                        <div
                          key={cat.id}
                          onMouseEnter={(e) =>
                            handleCategoryHover(
                              cat,
                              e,
                            )
                          }
                          onClick={() => {
                            setSelectedCategory(
                              cat,
                            );

                            setSelectedType(
                              null,
                            );

                            setOpen(false);
                            setActiveCat(null);
                            setTypes([]);
                            updateProductFilters(cat, null);
                          }}
                          className={`
                            mx-1
                            cursor-pointer
                            rounded-xl
                            px-4
                            py-2.5
                            text-sm
                            transition-colors
                            ${
                              active
                                ? `
                                  bg-[var(--brand-primary-soft)]
                                  font-semibold
                                  text-[var(--brand-primary)]
                                `
                                : `
                                  text-[var(--fg)]
                                  hover:bg-[var(--surface-soft)]
                                `
                            }
                          `}
                        >
                          {cat.name}
                        </div>
                      );
                    },
                  )

                )}

              </div>


              {/* =========================================
                  PRODUCT TYPE PANEL
              ========================================= */}

              {activeCat && (

                <div
                  style={{
                    top:
                      typePosTop -
                      pos.top,
                  }}
                  className="
                    absolute
                    left-[220px]
                    w-64
                    max-h-[45vh]
                    overflow-y-auto
                    overflow-x-hidden
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--card)]
                    py-2
                    text-[var(--fg)]
                    shadow-2xl
                    backdrop-blur-2xl
                  "
                >

                  {loadingTypes ? (

                    <div
                      className="
                        px-4
                        py-6
                        text-sm
                        text-[var(--text-soft)]
                      "
                    >
                      Memuat jenis produk...
                    </div>

                  ) : types.length === 0 ? (

                    <div
                      className="
                        px-4
                        py-6
                        text-sm
                        text-[var(--text-soft)]
                      "
                    >
                      Tidak ada jenis produk
                    </div>

                  ) : (

                    types.map(
                      (type) => {

                        const active =
                          selectedType?.id ===
                          type.id;

                        return (
                          <div
                            key={type.id}
                            onClick={() => {
                              setSelectedCategory(
                                activeCat,
                              );

                              setSelectedType(
                                type,
                              );

                              setOpen(false);
                              setActiveCat(null);
                              setTypes([]);
                              updateProductFilters(activeCat, type);
                            }}
                            className={`
                              mx-1
                              cursor-pointer
                              rounded-xl
                              px-4
                              py-2.5
                              text-sm
                              transition-colors
                              ${
                                active
                                  ? `
                                    bg-[var(--brand-primary-soft)]
                                    font-semibold
                                    text-[var(--brand-primary)]
                                  `
                                  : `
                                    text-[var(--fg)]
                                    hover:bg-[var(--surface-soft)]
                                  `
                              }
                            `}
                          >
                            {type.name}
                          </div>
                        );
                      },
                    )

                  )}

                </div>

              )}

            </div>

          </div>,

          document.body,
        )}

    </div>
  );
}
