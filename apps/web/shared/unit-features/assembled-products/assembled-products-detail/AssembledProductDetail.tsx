//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\AssembledProductDetail.tsx
//===============================================================================

"use client";

import {
  ArrowLeft,
  Edit3,
  Package,
  RefreshCw,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";
import ActionButton from "@/components/ui/buttons/ActionButton";

import useAssembledProductDetail from "./hooks/useAssembledProductDetail";

import AssembledProductOverview from "./components/AssembledProductOverview";
import AssembledProductInformation from "./components/AssembledProductInformation";
import AssembledProductComponents from "./components/AssembledProductComponents";
import AssembledProductPricing from "./components/AssembledProductPricing";
import AssembledProductMedia from "./components/AssembledProductMedia";

import type {
  AssembledProductDetailProps,
} from "./types/assembledProductDetail.types";

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductDetail(
  props: AssembledProductDetailProps,
) {
  const {
    item,
    loading,
    error,
    componentCount,
    hasComponents,
    hasMedia,
    handleBack,
    handleEdit,
    loadItem,
  } = useAssembledProductDetail(props);

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading && !item) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Detail Produk Rakitan"
          subtitle="Memuat informasi produk..."
        />

        <GlassCard
          className="
            flex
            min-h-[320px]
            items-center
            justify-center
            rounded-3xl
            p-8
          "
        >
          <div className="flex flex-col items-center gap-3">
            <RefreshCw
              size={24}
              className="
                animate-spin
                text-[var(--brand-primary)]
              "
            />

            <p
              className="
                text-sm
                text-[var(--text-soft)]
              "
            >
              Memuat detail produk...
            </p>
          </div>
        </GlassCard>
      </div>
    );
  }

  /* ============================================================
     ERROR
  ============================================================ */

  if (error && !item) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Detail Produk Rakitan"
          subtitle="Informasi produk tidak dapat dimuat."
          actions={
            <ActionButton
              icon={ArrowLeft}
              label="Kembali"
              onClick={handleBack}
            />
          }
        />

        <GlassCard
          className="
            flex
            min-h-[320px]
            items-center
            justify-center
            rounded-3xl
            p-8
          "
        >
          <div
            className="
              flex
              max-w-md
              flex-col
              items-center
              text-center
            "
          >
            <IconWrapper
              icon={Package}
              variant="primary"
              size={24}
              className="
                h-14
                w-14
                rounded-2xl
              "
            />

            <h3
              className="
                mt-4
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              Produk tidak ditemukan
            </h3>

            <p
              className="
                mt-1
                text-sm
                leading-6
                text-[var(--text-soft)]
              "
            >
              {error}
            </p>

            <div
              className="
                mt-5
                flex
                flex-wrap
                justify-center
                gap-2
              "
            >
              <ActionButton
                icon={RefreshCw}
                label="Coba Lagi"
                onClick={loadItem}
              />
            </div>
          </div>
        </GlassCard>
      </div>
    );
  }

  /* ============================================================
     EMPTY
  ============================================================ */

  if (!item) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Detail Produk Rakitan"
          subtitle="Informasi produk tidak tersedia."
          actions={
            <ActionButton
              icon={ArrowLeft}
              label="Kembali"
              onClick={handleBack}
            />
          }
        />

        <GlassCard
          className="
            flex
            min-h-[320px]
            items-center
            justify-center
            rounded-3xl
            p-8
          "
        >
          <div className="text-center">
            <IconWrapper
              icon={Package}
              variant="primary"
              size={24}
              className="
                mx-auto
                h-14
                w-14
                rounded-2xl
              "
            />

            <p
              className="
                mt-4
                text-sm
                text-[var(--text-soft)]
              "
            >
              Data produk belum tersedia.
            </p>

          </div>
        </GlassCard>
      </div>
    );
  }

  /* ============================================================
     MAIN
  ============================================================ */

  return (
    <div className="space-y-6">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title={item.name}
        subtitle="Detail lengkap produk rakitan."
        actions={
          <div className="flex items-center gap-2">
            <ActionButton
              icon={ArrowLeft}
              label="Kembali"
              onClick={handleBack}
            />

						<ActionButton
							icon={Edit3}
							label="Edit"
							onClick={handleEdit}
						/>
          </div>
        }
      />

      {/* ============================================================
          ERROR REFRESH
      ============================================================ */}

      {error && (
        <div
          className="
            flex
            items-center
            justify-between
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-3
          "
        >
          <p
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            {error}
          </p>

          <ActionButton
            icon={RefreshCw}
            label="Refresh"
            onClick={loadItem}
          />
        </div>
      )}

      {/* ============================================================
          OVERVIEW
      ============================================================ */}

      <AssembledProductOverview
        product={item}
      />

      {/* ============================================================
          INFORMATION
      ============================================================ */}

      <AssembledProductInformation
        product={item}
      />

      {/* ============================================================
          COMPONENTS
      ============================================================ */}

      <AssembledProductComponents
        components={item.components}
      />

      {/* ============================================================
          PRICING
      ============================================================ */}

      <AssembledProductPricing
        product={item}
      />

      {/* ============================================================
          MEDIA
      ============================================================ */}

      <AssembledProductMedia
        product={item}
      />

      {/* ============================================================
          FOOTER SUMMARY
      ============================================================ */}

      <div
        className="
          flex
          flex-col
          gap-3
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-4
          py-3
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div className="flex items-center gap-2">
          <Package
            size={15}
            className="text-[var(--text-soft)]"
          />

          <span
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            {componentCount} komponen
            {hasComponents
              ? " terdaftar"
              : " belum tersedia"}
            {hasMedia
              ? " • Media tersedia"
              : " • Belum ada media"}
          </span>
        </div>

				<ActionButton
					icon={Edit3}
					label="Edit Produk"
					onClick={handleEdit}
				/>
      </div>
    </div>
  );
}
