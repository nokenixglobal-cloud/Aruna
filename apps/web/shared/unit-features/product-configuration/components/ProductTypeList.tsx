// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductTypeList.tsx
// ======================================================

"use client";

import { Package } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";

import { ProductTypeRow } from "./ProductTypeRow";

import type {
  ProductConfigurationMode,
  ProductTypeConfiguration,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductTypeListProps = {
  categoryId: string;

  categoryName: string;

  data: ProductTypeConfiguration[];

  mode: ProductConfigurationMode;

  loading: boolean;

  onEdit: (
    item: ProductTypeConfiguration,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggle: (
    id: string,
  ) => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductTypeList({
  categoryId,
  categoryName,
  data,
  mode,
  loading,
  onEdit,
  onDelete,
  onToggle,
}: ProductTypeListProps) {
  void categoryId;

  const isSystem = mode === "SYSTEM";

  return (
    <div className="space-y-3">
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          items-center
          justify-between
          gap-3
        "
      >
        <div className="min-w-0">
          <p
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-[var(--text-soft)]
            "
          >
            Jenis Produk
          </p>

          <p
            className="
              mt-1
              text-[10px]
              text-[var(--text-muted)]
            "
          >
            Daftar jenis pada kategori{" "}
            <span
              className="
                font-semibold
                text-[var(--fg)]
              "
            >
              {categoryName}
            </span>
            .
          </p>
        </div>

        <span
          className="
            shrink-0
            rounded-full
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            px-2.5
            py-1
            text-[9px]
            font-semibold
            text-[var(--text-soft)]
          "
        >
          {data.length} Item
        </span>
      </div>

      {/* =================================================
          DATA
      ================================================= */}

      {data.length > 0 ? (
        <div className="space-y-2">
          {data.map((item, index) => (
            <ProductTypeRow
              key={String(item.id)}
              item={item}
              index={index}
              mode={mode}
              loading={loading}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggle={onToggle}
            />
          ))}
        </div>
      ) : (
        /* =================================================
           EMPTY
        ================================================= */

        <GlassCard
          className="
            overflow-hidden
            border-[var(--border-soft)]
            bg-[var(--surface)]
          "
        >
          <EmptyState
            variant="compact"
            className="py-7"
            icon={
              <div
                className="
                  relative
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                "
              >
                <span
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    rounded-2xl
                    bg-[var(--brand-primary-soft)]
                    opacity-30
                    blur-xl
                  "
                />

                <Package
                  size={21}
                  strokeWidth={1.5}
                  className="
                    relative
                    z-10
                    text-[var(--primary)]
                  "
                />
              </div>
            }
            title="Belum ada jenis produk"
            description={
              isSystem
                ? "Tambahkan jenis produk ke kategori master melalui menu Tambah."
                : "Gunakan jenis master atau tambahkan jenis custom untuk konfigurasi ini melalui menu Tambah."
            }
          />
        </GlassCard>
      )}
    </div>
  );
}

