//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\components\AssembledProductInformation.tsx
//===============================================================================

"use client";

import {
  CalendarDays,
  FileText,
  Hash,
  Info,
  Package,
  Tag,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

import {
  formatDate,
  getProductionTypeLabel,
} from "../utils/assembledProductDetail.utils";

import type {
  AssembledProductDetail,
} from "../types/assembledProductDetail.types";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductInformationProps = {
  product: AssembledProductDetail;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductInformation({
  product,
}: AssembledProductInformationProps) {
  return (
    <GlassCard
      className="
        rounded-3xl
        p-6
        md:p-8
      "
    >
      <div className="space-y-6">
        {/* ============================================================
            HEADER
        ============================================================ */}

        <div className="flex items-center gap-3">
          <IconWrapper
            icon={Info}
            variant="primary"
            size={20}
            className="
              h-10
              w-10
              rounded-xl
            "
          />

          <div>
            <h3
              className="
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              Informasi Produk
            </h3>

            <p
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              Informasi dasar dan deskripsi
              produk rakitan.
            </p>
          </div>
        </div>

        {/* ============================================================
            BASIC INFORMATION
        ============================================================ */}

        <div
          className="
            grid
            gap-x-6
            gap-y-5
            sm:grid-cols-2
          "
        >
          <InfoItem
            icon={Hash}
            label="ID Produk"
            value={product.id}
          />

          <InfoItem
            icon={Package}
            label="Nama Produk"
            value={product.name}
          />

          <InfoItem
            icon={Tag}
            label="Kategori Produk"
            value={
              product.product_category_name ||
              "Belum tersedia"
            }
          />

          <InfoItem
            icon={Tag}
            label="Jenis Produk"
            value={
              product.product_type_name ||
              "Belum tersedia"
            }
          />

          <InfoItem
            icon={Package}
            label="Tipe Produksi"
            value={getProductionTypeLabel(
              product.production_type,
            )}
          />

          <InfoItem
            icon={Package}
            label="Satuan Produk"
            value={
              product.product_unit_name
                ? `${product.product_unit_name}${
                    product.product_unit_symbol
                      ? ` (${product.product_unit_symbol})`
                      : ""
                  }`
                : "Belum tersedia"
            }
          />
        </div>

        {/* ============================================================
            DESCRIPTION
        ============================================================ */}

        <div
          className="
            space-y-3
            border-t
            border-[var(--border-soft)]
            pt-5
          "
        >
          <div className="flex items-center gap-2">
            <FileText
              size={17}
              className="text-[var(--text-soft)]"
            />

            <h4
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Deskripsi
            </h4>
          </div>

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <p
              className="
                whitespace-pre-wrap
                text-sm
                leading-6
                text-[var(--fg)]
              "
            >
              {product.description?.trim() ||
                "Belum ada deskripsi produk."}
            </p>
          </div>
        </div>

        {/* ============================================================
            TIMESTAMPS
        ============================================================ */}

        {(product.created_at ||
          product.updated_at) && (
          <div
            className="
              grid
              gap-3
              border-t
              border-[var(--border-soft)]
              pt-5
              sm:grid-cols-2
            "
          >
            {product.created_at && (
              <DateItem
                icon={CalendarDays}
                label="Dibuat"
                value={formatDate(
                  product.created_at,
                )}
              />
            )}

            {product.updated_at && (
              <DateItem
                icon={CalendarDays}
                label="Terakhir Diperbarui"
                value={formatDate(
                  product.updated_at,
                )}
              />
            )}
          </div>
        )}
      </div>
    </GlassCard>
  );
}

/* ============================================================
   INFO ITEM
============================================================ */

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Hash;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        flex
        min-w-0
        items-start
        gap-3
      "
    >
      <IconWrapper
        icon={Icon}
        variant="primary"
        size={16}
        className="
          h-9
          w-9
          shrink-0
          rounded-xl
        "
      />

      <div className="min-w-0">
        <p
          className="
            text-[10px]
            font-medium
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
          "
        >
          {label}
        </p>

        <p
          className="
            mt-1
            break-words
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {value || "-"}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   DATE ITEM
============================================================ */

function DateItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-4
        py-3
      "
    >
      <div className="flex items-center gap-2">
        <Icon
          size={15}
          className="text-[var(--text-soft)]"
        />

        <span
          className="
            text-[10px]
            font-medium
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
          "
        >
          {label}
        </span>
      </div>

      <p
        className="
          mt-1.5
          text-sm
          font-semibold
          text-[var(--fg)]
        "
      >
        {value}
      </p>
    </div>
  );
}