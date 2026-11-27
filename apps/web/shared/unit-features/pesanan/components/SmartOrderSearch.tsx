//===============================================================
// apps\web\shared\unit-features\pesanan\components\SmartOrderSearch.tsx
//===============================================================

"use client";

import {
  Search,
} from "lucide-react";

import SearchInput from "@/components/ui/forms/SearchInput";

import type {
  ExtendedProduct,
} from "./SmartOrderBuilder";

// =====================================================
// PROPS
// =====================================================

export type SmartOrderSearchProps = {
  search: string;

  filteredProducts: ExtendedProduct[];

  showDropdown: boolean;

  onSearchChange: (
    value: string,
  ) => void;

  onFocus: () => void;

  onSelectProduct: (
    product: ExtendedProduct,
  ) => void;

  onOpenDropdown: () => void;

  onCloseDropdown: () => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function SmartOrderSearch({
  search,
  filteredProducts,
  showDropdown,
  onSearchChange,
  onFocus,
  onSelectProduct,
  onOpenDropdown,
  onCloseDropdown,
}: SmartOrderSearchProps) {
  return (
    <div
      className="
        relative
        mb-4
      "
      onClick={(event) =>
        event.stopPropagation()
      }
    >
      {/* =================================================
          SEARCH INPUT
      ================================================= */}

      <SearchInput
        value={search}
        placeholder="Cari dan pilih produk..."
        icon={Search}
        clearable
        onChange={(value) => {
          onSearchChange(value);
          onOpenDropdown();
        }}
        onFocus={onFocus}
      />

      {/* =================================================
          SEARCH DROPDOWN
      ================================================= */}

      {showDropdown &&
        search && (
          <div
            className="
              absolute
              z-10
              mt-1
              max-h-60
              w-full
              overflow-auto
              rounded-xl
              border
              bg-[var(--surface)]
              shadow-lg
            "
          >
            {filteredProducts.length >
            0 ? (
              filteredProducts.map(
                (product) => (
                  <button
                    key={
                      product.id
                    }
                    type="button"
                    onClick={() => {
                      onSelectProduct(
                        product,
                      );

                      onSearchChange(
                        product.name,
                      );

                      onCloseDropdown();
                    }}
                    className="
                      flex
                      w-full
                      cursor-pointer
                      items-center
                      gap-3
                      p-3
                      text-left
                      transition
                      hover:bg-[var(--surface-soft)]
                    "
                  >
                    {/* FOTO */}

                    <img
                      src={
                        product.image ||
                        "/no-image.png"
                      }
                      alt={
                        product.name
                      }
                      className="
                        h-9
                        w-9
                        rounded-lg
                        object-cover
                      "
                    />

                    {/* NAMA */}

                    <div
                      className="
                        min-w-0
                        flex-1
                        text-sm
                      "
                    >
                      <div
                        className="
                          truncate
                          font-medium
                          text-[var(--fg)]
                        "
                      >
                        {
                          product.name
                        }
                      </div>
                    </div>

                    {/* SATUAN */}

                    <div
                      className="
                        whitespace-nowrap
                        text-xs
                        text-[var(--text-soft)]
                      "
                    >
                      {product.unit ||
                        "-"}
                    </div>
                  </button>
                ),
              )
            ) : (
              <div
                className="
                  p-4
                  text-center
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                Produk tidak
                ditemukan
              </div>
            )}
          </div>
        )}
    </div>
  );
}
