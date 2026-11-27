//====================================================
// apps\web\components\public\header\BrandSelector.tsx
//====================================================

"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import {
  useRouter,
  useSearchParams,
  usePathname,
} from "next/navigation";

import { Tag } from "lucide-react";

type Brand = {
  id: string;
  name: string;
  logo_url?: string | null;
};

export default function BrandSelector() {

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // =====================================================
  // STATE
  // =====================================================

  const [open, setOpen] =
    useState(false);

  const [mounted, setMounted] =
    useState(false);

  const [brands, setBrands] =
    useState<Brand[]>([]);

  const [pos, setPos] =
    useState({
      top: 0,
      left: 0,
    });

  const [selectedBrandName, setSelectedBrandName] =
    useState("Brand");

  // =====================================================
  // REFS
  // =====================================================

  const triggerRef =
    useRef<HTMLDivElement | null>(
      null,
    );

  const closeTimeout =
    useRef<NodeJS.Timeout | null>(
      null,
    );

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
  // SYNC URL → SELECTED BRAND
  // =====================================================

  useEffect(() => {

    const brandId =
      searchParams.get("brand");

    if (!brandId) {
      setSelectedBrandName(
        "Brand",
      );

      return;
    }

    const found =
      brands.find(
        (brand) =>
          brand.id === brandId,
      );

    if (found) {
      setSelectedBrandName(
        found.name,
      );
    }

  }, [
    searchParams,
    brands,
  ]);

  // =====================================================
  // POPUP POSITION
  // =====================================================

  useEffect(() => {

    if (
      !open ||
      !triggerRef.current
    ) {
      return;
    }

    const updatePosition = () => {

      const rect =
        triggerRef.current
          ?.getBoundingClientRect();

      if (!rect) return;

      setPos({
        top:
          rect.bottom + 8,

        left:
          rect.left,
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
  // FETCH BRANDS
  // =====================================================

  useEffect(() => {

    let mountedRequest = true;

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/marketplace/brands`,
      {
        credentials:
          "include",
      },
    )
      .then((res) => {

        if (!res.ok) {
          throw new Error(
            "Failed to load brands",
          );
        }

        return res.json();

      })
      .then((res) => {

        if (!mountedRequest) return;

        setBrands(
          Array.isArray(
            res?.data,
          )
            ? res.data
            : [],
        );

      })
      .catch(() => {

        if (!mountedRequest) return;

        setBrands([]);

      });

    return () => {
      mountedRequest = false;
    };

  }, []);

  // =====================================================
  // UPDATE URL
  // =====================================================

  const updateURL = (
    id: string | null,
    name: string | null,
  ) => {

    const params =
      new URLSearchParams(
        searchParams.toString(),
      );

    if (id && name) {

      params.set(
        "brand",
        id,
      );

      params.set(
        "brand_nama",
        name,
      );

    } else {

      params.delete(
        "brand",
      );

      params.delete(
        "brand_nama",
      );

    }

    const query = params.toString();
    const isProductContext = pathname === "/products" || (pathname === "/search" && Boolean(searchParams.get("q")));
    const targetPath = isProductContext || !id ? pathname : "/products";

    router.push(
      query
        ? `${targetPath}?${query}`
        : targetPath,
    );

  };

  // =====================================================
  // CLOSE HELPERS
  // =====================================================

  const openMenu = () => {

    if (closeTimeout.current) {
      clearTimeout(
        closeTimeout.current,
      );
    }

    setOpen(true);
  };

  const closeMenu = () => {

    if (closeTimeout.current) {
      clearTimeout(
        closeTimeout.current,
      );
    }

    closeTimeout.current =
      setTimeout(
        () => setOpen(false),
        120,
      );

  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      ref={triggerRef}
      className="
        relative
        z-50
      "
      onMouseEnter={
        openMenu
      }
      onMouseLeave={
        closeMenu
      }
    >

      {/* =================================================
          TRIGGER
      ================================================= */}

      <button
        type="button"
        className="
          inline-flex
          items-center
          gap-1.5
          rounded-lg
          px-2
          py-1.5
          text-sm
          font-medium
          text-[var(--fg)]
          transition-colors
          duration-200
          hover:bg-[var(--brand-primary-soft)]
          hover:text-[var(--brand-primary)]
        "
      >

        <Tag
          size={15}
          className="
            text-[var(--brand-primary)]
          "
        />

        <span className="max-w-[120px] truncate">
          {selectedBrandName}
        </span>

        <span
          className="
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          ▾
        </span>

      </button>


      {/* =================================================
          PORTAL MENU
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
              pointer-events-auto
            "
            onMouseEnter={() => {

              if (
                closeTimeout.current
              ) {
                clearTimeout(
                  closeTimeout.current,
                );
              }

            }}
            onMouseLeave={
              closeMenu
            }
          >

            <div
              className="
                w-60
                max-h-[45vh]
                overflow-y-auto
                overflow-hidden
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                text-[var(--fg)]
                shadow-2xl
                backdrop-blur-xl
                py-2
              "
            >

              {/* =================================================
                  HEADER
              ================================================= */}

              <div
                className="
                  border-b
                  border-[var(--border-soft)]
                  px-4
                  py-2.5
                "
              >

                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-[var(--text-soft)]
                  "
                >
                  Pilih Brand
                </p>

              </div>


              {/* =================================================
                  RESET
              ================================================= */}

              <button
                type="button"
                onClick={() => {

                  setSelectedBrandName(
                    "Brand",
                  );

                  updateURL(
                    null,
                    null,
                  );

                  setOpen(false);

                }}
                className="
                  flex
                  w-full
                  items-center
                  gap-2
                  px-4
                  py-2.5
                  text-left
                  text-sm
                  font-semibold
                  text-[var(--brand-primary)]
                  transition-colors
                  hover:bg-[var(--brand-primary-soft)]
                "
              >

                <Tag
                  size={15}
                />

                Semua Brand

              </button>


              {/* =================================================
                  BRAND LIST
              ================================================= */}

              {brands.length === 0 ? (

                <div
                  className="
                    px-4
                    py-6
                    text-center
                    text-xs
                    text-[var(--text-soft)]
                  "
                >
                  Brand belum tersedia.
                </div>

              ) : (

                brands.map(
                  (brand) => {

                    const selected =
                      searchParams.get(
                        "brand",
                      ) === brand.id;

                    return (

                      <button
                        key={brand.id}
                        type="button"
                        onClick={() => {

                          setSelectedBrandName(
                            brand.name,
                          );

                          updateURL(
                            brand.id,
                            brand.name,
                          );

                          setOpen(false);

                        }}
                        className={`
                          flex
                          w-full
                          items-center
                          gap-3
                          px-4
                          py-2.5
                          text-left
                          text-sm
                          transition-colors
                          ${
                            selected
                              ? `
                                bg-[var(--brand-primary-soft)]
                                text-[var(--brand-primary)]
                                font-semibold
                              `
                              : `
                                text-[var(--fg)]
                                hover:bg-[var(--surface-soft)]
                                hover:text-[var(--brand-primary)]
                              `
                          }
                        `}
                      >

                        {/* LOGO */}

                        {brand.logo_url ? (

                          <div
                            className="
                              flex
                              h-7
                              w-7
                              shrink-0
                              items-center
                              justify-center
                              overflow-hidden
                              rounded-lg
                              border
                              border-[var(--border-soft)]
                              bg-[var(--surface)]
                            "
                          >

                            <img
                              src={
                                brand.logo_url
                              }
                              alt={
                                brand.name
                              }
                              className="
                                h-full
                                w-full
                                object-contain
                                p-1
                              "
                            />

                          </div>

                        ) : (

                          <div
                            className="
                              flex
                              h-7
                              w-7
                              shrink-0
                              items-center
                              justify-center
                              rounded-lg
                              bg-[var(--brand-primary-soft)]
                              text-[var(--brand-primary)]
                            "
                          >

                            <Tag
                              size={14}
                            />

                          </div>

                        )}


                        {/* NAME */}

                        <span
                          className="
                            min-w-0
                            flex-1
                            truncate
                          "
                        >
                          {brand.name}
                        </span>


                        {/* SELECTED */}

                        {selected && (

                          <span
                            className="
                              h-1.5
                              w-1.5
                              shrink-0
                              rounded-full
                              bg-[var(--brand-primary)]
                            "
                          />

                        )}

                      </button>

                    );

                  },
                )

              )}

            </div>

          </div>,

          document.body,
        )}

    </div>
  );
}
