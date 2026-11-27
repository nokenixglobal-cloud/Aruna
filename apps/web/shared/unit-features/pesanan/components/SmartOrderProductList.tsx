//===============================================================
// apps\web\shared\unit-features\pesanan\components\SmartOrderProductList.tsx
//===============================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Package,
} from "lucide-react";

import RowActionMenu from "@/components/ui/common/RowActionMenu";
import ProductCard from "@/components/public/product/ProductCard";

import {
  formatRupiah,
} from "@/lib/order-engine";

import type {
  ExtendedProduct,
} from "./SmartOrderBuilder";

// =====================================================
// TYPES
// =====================================================

export type SmartOrderProductListViewMode =
  | "grid"
  | "list";

// =====================================================
// PROPS
// =====================================================

export type SmartOrderProductListProps = {
  products: ExtendedProduct[];

  viewMode: SmartOrderProductListViewMode;

  onViewModeChange: (
    mode: SmartOrderProductListViewMode,
  ) => void;

  onSelectProduct: (
    product: ExtendedProduct,
  ) => void;

  onPreview: (
    product: ExtendedProduct,
  ) => void;
};

// =====================================================
// CONSTANT
// =====================================================

const ITEMS_PER_PAGE = 30;

// =====================================================
// COMPONENT
// =====================================================

export default function SmartOrderProductList({
  products,
  viewMode,
  onViewModeChange,
  onSelectProduct,
  onPreview,
}: SmartOrderProductListProps) {
  // ===================================================
  // STATE
  // ===================================================

  const [
    currentPage,
    setCurrentPage,
  ] = useState(1);

  // ===================================================
  // PAGINATION
  // ===================================================

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        products.length /
          ITEMS_PER_PAGE,
      ),
    );

  useEffect(() => {
    if (
      currentPage >
      totalPages
    ) {
      setCurrentPage(
        totalPages,
      );
    }
  }, [
    currentPage,
    totalPages,
  ]);

  const paginatedProducts =
    useMemo(() => {
      const start =
        (currentPage - 1) *
        ITEMS_PER_PAGE;

      return products.slice(
        start,
        start +
          ITEMS_PER_PAGE,
      );
    }, [
      products,
      currentPage,
    ]);

  // ===================================================
  // PAGE RANGE
  // ===================================================

  const pageNumbers =
    useMemo(() => {
      if (
        totalPages <= 7
      ) {
        return Array.from(
          {
            length:
              totalPages,
          },
          (_, index) =>
            index + 1,
        );
      }

      const pages: (
        | number
        | "ellipsis"
      )[] = [];

      pages.push(1);

      if (
        currentPage > 4
      ) {
        pages.push(
          "ellipsis",
        );
      }

      const start =
        Math.max(
          2,
          currentPage - 1,
        );

      const end =
        Math.min(
          totalPages - 1,
          currentPage + 1,
        );

      for (
        let page = start;
        page <= end;
        page++
      ) {
        if (
          !pages.includes(
            page,
          )
        ) {
          pages.push(page);
        }
      }

      if (
        currentPage <
        totalPages - 3
      ) {
        pages.push(
          "ellipsis",
        );
      }

      pages.push(
        totalPages,
      );

      return pages;
    }, [
      currentPage,
      totalPages,
    ]);

  // ===================================================
  // PAGE CHANGE
  // ===================================================

  const goToPage = (page: number) => {
    const nextPage = Math.min(
      Math.max(page, 1),
      totalPages,
    );

    setCurrentPage(nextPage);
  };
  // ===================================================
  // RANGE INFO
  // ===================================================

  const startItem =
    products.length === 0
      ? 0
      : (currentPage - 1) *
          ITEMS_PER_PAGE +
        1;

  const endItem =
    Math.min(
      currentPage *
        ITEMS_PER_PAGE,
      products.length,
    );

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <section
      className="
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        shadow-sm
        transition-shadow
        duration-300
        hover:shadow-md
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          flex-col
          gap-4
          border-b
          border-[var(--border-soft)]
          p-5
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        {/* TITLE */}
        <div className="min-w-0">
          <div
            className="
              flex
              items-center
              gap-2
            "
          >
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--surface-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Package
                size={18}
                strokeWidth={2}
              />
            </div>

            <div>
              <div
                className="
                  text-base
                  font-bold
                  tracking-tight
                  text-[var(--fg)]
                "
              >
                Produk
              </div>

              <div
                className="
                  mt-0.5
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Pilih produk yang ingin
                ditambahkan ke pesanan
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT HEADER */}
        <div
          className="
            flex
            flex-wrap
            items-center
            gap-3
          "
        >
          {products.length >
            0 && (
            <div
              className="
                rounded-lg
                bg-[var(--surface-soft)]
                px-3
                py-1.5
                text-xs
                font-medium
                text-[var(--text-soft)]
              "
            >
              {products.length.toLocaleString(
                "id-ID",
              )}{" "}
              produk
            </div>
          )}

          {/* VIEW MODE */}
          <div
            className="
              flex
              shrink-0
              items-center
              gap-1
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-1
            "
            role="group"
            aria-label="Mode tampilan produk"
          >
            <button
              type="button"
              aria-label="Tampilan grid"
              aria-pressed={
                viewMode ===
                "grid"
              }
              title="Tampilan grid"
              onClick={() =>
                onViewModeChange(
                  "grid",
                )
              }
              className={`
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-lg
                transition-all
                duration-200
                focus:outline-none
                focus:ring-2
                focus:ring-[var(--brand-primary-soft)]
                ${
                  viewMode ===
                  "grid"
                    ? `
                      bg-[var(--brand-primary)]
                      text-white
                      shadow-sm
                    `
                    : `
                      text-[var(--text-soft)]
                      hover:bg-[var(--surface)]
                      hover:text-[var(--fg)]
                    `
                }
              `}
            >
              <LayoutGrid
                size={16}
                strokeWidth={2}
              />
            </button>

            <button
              type="button"
              aria-label="Tampilan list"
              aria-pressed={
                viewMode ===
                "list"
              }
              title="Tampilan list"
              onClick={() =>
                onViewModeChange(
                  "list",
                )
              }
              className={`
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-lg
                transition-all
                duration-200
                focus:outline-none
                focus:ring-2
                focus:ring-[var(--brand-primary-soft)]
                ${
                  viewMode ===
                  "list"
                    ? `
                      bg-[var(--brand-primary)]
                      text-white
                      shadow-sm
                    `
                    : `
                      text-[var(--text-soft)]
                      hover:bg-[var(--surface)]
                      hover:text-[var(--fg)]
                    `
                }
              `}
            >
              <List
                size={17}
                strokeWidth={2}
              />
            </button>
          </div>
        </div>
      </div>

      {/* =================================================
          PRODUCT CONTENT
      ================================================= */}

      <div className="p-5">
        {/* =================================================
            GRID MODE
        ================================================= */}

        {viewMode ===
        "grid" ? (
          <div
            className="
              grid
              grid-cols-2
              gap-3
              sm:grid-cols-3
              md:grid-cols-4
              lg:grid-cols-5
              xl:grid-cols-6
            "
          >
            {paginatedProducts.map(
              (product) => (
                <div
                  key={
                    product.id
                  }
                  className="
                    group
                    relative
                    min-w-0
                    cursor-pointer
                  "
                  role="button"
                  tabIndex={0}
                  aria-label={`Pilih ${product.name}`}
                  onClick={() =>
                    onSelectProduct(
                      product,
                    )
                  }
                  onKeyDown={(
                    event,
                  ) => {
                    if (
                      event.key ===
                        "Enter" ||
                      event.key ===
                        " "
                    ) {
                      event.preventDefault();

                      onSelectProduct(
                        product,
                      );
                    }
                  }}
                >
                  {/* ACTION */}
                  <div
                    className="
                      absolute
                      right-2
                      top-2
                      z-30
                      opacity-90
                      transition-opacity
                      duration-200
                      group-hover:opacity-100
                    "
                    onClick={(
                      event,
                    ) =>
                      event.stopPropagation()
                    }
                    onKeyDown={(
                      event,
                    ) =>
                      event.stopPropagation()
                    }
                  >
                    <RowActionMenu
                      actions={[
                        {
                          label:
                            "Preview",
                          onClick:
                            () =>
                              onPreview(
                                product,
                              ),
                        },
                      ]}
                    />
                  </div>

                  {/* CARD */}
                  <div
                    className="
                      overflow-hidden
                      rounded-2xl
                      transition-all
                      duration-300
                      group-hover:-translate-y-0.5
                      group-hover:shadow-lg
                      group-focus-visible:ring-2
                      group-focus-visible:ring-[var(--brand-primary)]
                      group-focus-visible:ring-offset-2
                    "
                  >
                    <div
                      className="
                        pointer-events-none
                      "
                    >
                      <ProductCard
                        slug="#"
                        name={
                          product.name
                        }
                        image={
                          product.image ||
                          "/no-image.png"
                        }
                        tenant={`Produk / ${
                          product.unit ||
                          "-"
                        }`}
                        price={
                          product.price
                        }
                        priceMode="SIMPLE"
                        isActive
                        hideRating
                      />
                    </div>
                  </div>
                </div>
              ),
            )}

            {/* EMPTY */}
            {products.length ===
              0 && (
              <EmptyState
                icon={
                  <LayoutGrid
                    size={18}
                  />
                }
              />
            )}
          </div>
        ) : (
          /* =================================================
             LIST MODE
          ================================================= */

          <div
            className="
              flex
              flex-col
              gap-2
            "
          >
            {paginatedProducts.map(
              (product) => (
                <div
                  key={
                    product.id
                  }
                  role="button"
                  tabIndex={0}
                  aria-label={`Pilih ${product.name}`}
                  className="
                    group
                    flex
                    cursor-pointer
                    items-center
                    gap-3
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    p-3
                    transition-all
                    duration-200
                    hover:border-[var(--brand-primary-hover)]
                    hover:bg-[var(--surface-soft)]
                    hover:shadow-sm
                    focus:outline-none
                    focus:ring-2
                    focus:ring-[var(--brand-primary-soft)]
                  "
                  onClick={() =>
                    onSelectProduct(
                      product,
                    )
                  }
                  onKeyDown={(
                    event,
                  ) => {
                    if (
                      event.key ===
                        "Enter" ||
                      event.key ===
                        " "
                    ) {
                      event.preventDefault();

                      onSelectProduct(
                        product,
                      );
                    }
                  }}
                >
                  {/* ACTION */}
                  <div
                    className="
                      shrink-0
                    "
                    onClick={(
                      event,
                    ) =>
                      event.stopPropagation()
                    }
                    onKeyDown={(
                      event,
                    ) =>
                      event.stopPropagation()
                    }
                  >
                    <RowActionMenu
                      actions={[
                        {
                          label:
                            "Preview",
                          onClick:
                            () =>
                              onPreview(
                                product,
                              ),
                        },
                      ]}
                    />
                  </div>

                  {/* IMAGE */}
                  <div
                    className="
                      relative
                      h-14
                      w-14
                      shrink-0
                      overflow-hidden
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                    "
                  >
                    {product.image ? (
                      <img
                        src={
                          product.image
                        }
                        alt={
                          product.name
                        }
                        loading="lazy"
                        onError={(
                          event,
                        ) => {
                          event.currentTarget.style.display =
                            "none";

                          const fallback =
                            event.currentTarget
                              .nextElementSibling;

                          if (
                            fallback
                          ) {
                            fallback.classList.remove(
                              "hidden",
                            );
                          }
                        }}
                        className="
                          h-full
                          w-full
                          object-cover
                          transition-transform
                          duration-300
                          group-hover:scale-105
                        "
                      />
                    ) : null}

                    <div
                      className={`
                        flex
                        h-full
                        w-full
                        items-center
                        justify-center
                        bg-[var(--surface-soft)]
                        ${
                          product.image
                            ? "hidden"
                            : ""
                        }
                      `}
                    >
                      <Package
                        size={22}
                        strokeWidth={1.7}
                        className="
                          text-[var(--text-soft)]
                        "
                      />
                    </div>
                  </div>

                  {/* PRODUCT DATA */}
                  <div
                    className="
                      min-w-0
                      flex-1
                    "
                  >
                    <div
                      className="
                        truncate
                        text-sm
                        font-semibold
                        text-[var(--fg)]
                      "
                    >
                      {
                        product.name
                      }
                    </div>

                    <div
                      className="
                        mt-1
                        flex
                        min-w-0
                        flex-wrap
                        items-center
                        gap-x-2
                        gap-y-1
                        text-xs
                        text-[var(--text-soft)]
                      "
                    >
                      <span>
                        {product.type ===
                        "assembled"
                          ? "Produk Rakitan"
                          : "Produk"}
                      </span>

                      <span
                        className="
                          text-[var(--border-soft)]
                        "
                      >
                        •
                      </span>

                      <span>
                        Satuan:{" "}
                        {product.unit ||
                          "-"}
                      </span>
                    </div>
                  </div>

                  {/* PRICE */}
                  <div
                    className="
                      shrink-0
                      text-right
                    "
                  >
                    <div
                      className="
                        whitespace-nowrap
                        text-sm
                        font-bold
                        text-emerald-600
                      "
                    >
                      {formatRupiah(
                        Number(
                          product.price ||
                            0,
                        ),
                      )}
                    </div>
                  </div>
                </div>
              ),
            )}

            {/* EMPTY */}
            {products.length ===
              0 && (
              <EmptyState
                icon={
                  <List
                    size={18}
                  />
                }
              />
            )}
          </div>
        )}

        {/* =================================================
            PAGINATION
        ================================================= */}

        {products.length >
          ITEMS_PER_PAGE && (
          <div
            className="
              mt-6
              flex
              flex-col
              gap-4
              border-t
              border-[var(--border-soft)]
              pt-5
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            {/* RANGE */}
            <div
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Menampilkan{" "}
              <span
                className="
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {startItem}
                –
                {endItem}
              </span>{" "}
              dari{" "}
              <span
                className="
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {products.length}
              </span>{" "}
              produk
            </div>

            {/* PAGINATION */}
            <div
              className="
                flex
                items-center
                gap-1
              "
              aria-label="Pagination produk"
            >
              {/* PREVIOUS */}
              <button
                type="button"
                disabled={
                  currentPage ===
                  1
                }
                onClick={() =>
                  goToPage(
                    currentPage -
                      1,
                  )
                }
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  text-[var(--text-soft)]
                  transition-all
                  hover:bg-[var(--surface-soft)]
                  hover:text-[var(--fg)]
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
                aria-label="Halaman sebelumnya"
              >
                <ChevronLeft
                  size={17}
                />
              </button>

              {/* PAGE NUMBERS */}
              {pageNumbers.map(
                (
                  page,
                  index,
                ) =>
                  page ===
                  "ellipsis" ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="
                        flex
                        h-9
                        w-9
                        items-center
                        justify-center
                        text-xs
                        text-[var(--text-soft)]
                      "
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      onClick={() =>
                        goToPage(
                          page,
                        )
                      }
                      aria-current={
                        currentPage ===
                        page
                          ? "page"
                          : undefined
                      }
                      className={`
                        flex
                        h-9
                        min-w-9
                        items-center
                        justify-center
                        rounded-lg
                        px-2
                        text-xs
                        font-semibold
                        transition-all
                        ${
                          currentPage ===
                          page
                            ? `
                              bg-[var(--brand-primary)]
                              text-white
                              shadow-sm
                            `
                            : `
                              border
                              border-[var(--border-soft)]
                              bg-[var(--surface)]
                              text-[var(--text-soft)]
                              hover:bg-[var(--surface-soft)]
                              hover:text-[var(--fg)]
                            `
                        }
                      `}
                    >
                      {page}
                    </button>
                  ),
              )}

              {/* NEXT */}
              <button
                type="button"
                disabled={
                  currentPage ===
                  totalPages
                }
                onClick={() =>
                  goToPage(
                    currentPage +
                      1,
                  )
                }
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  text-[var(--text-soft)]
                  transition-all
                  hover:bg-[var(--surface-soft)]
                  hover:text-[var(--fg)]
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
                aria-label="Halaman berikutnya"
              >
                <ChevronRight
                  size={17}
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// =====================================================
// EMPTY STATE
// =====================================================

function EmptyState({
  icon,
}: {
  icon: React.ReactNode;
}) {
  return (
    <div
      className="
        col-span-full
        flex
        min-h-48
        flex-col
        items-center
        justify-center
        rounded-2xl
        border
        border-dashed
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-6
        text-center
      "
    >
      <div
        className="
          mb-2
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          bg-[var(--surface)]
          text-[var(--text-soft)]
          shadow-sm
        "
      >
        {icon}
      </div>

      <div
        className="
          text-sm
          font-semibold
          text-[var(--fg)]
        "
      >
        Produk tidak
        ditemukan
      </div>

      <div
        className="
          mt-1
          text-xs
          text-[var(--text-soft)]
        "
      >
        Belum ada produk yang
        tersedia.
      </div>
    </div>
  );
}