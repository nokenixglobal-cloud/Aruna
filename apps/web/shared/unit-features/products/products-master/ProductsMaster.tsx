//=========================================================================
// apps\web\shared\unit-features\products\ProductsMaster\ProductsMaster.tsx
//=========================================================================

"use client";

import {
  AlertTriangle,
  Layers3,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import RadioGroup from "@/components/ui/forms/RadioGroup";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

import ProductConfirmModal from "./components/ProductConfirmModal";
import ProductFilters from "./components/ProductFilters";
import ProductGrid from "./components/ProductGrid";
import ProductHeader from "./components/ProductHeader";
import ProductSummary from "./components/ProductSummary";
import ProductTable from "./components/ProductTable";

import { useProducts } from "./hooks/useProducts";

interface Props {
  mode: "TENANT" | "UNIT";
  tenantId?: string;
  unitUuid?: string;
  basePath: string;
  apiEndpoint: string;
  onSuccess?: () => void;
}

export default function ProductsMaster({
  mode,
  tenantId,
  unitUuid,
  basePath,
  apiEndpoint,
  onSuccess,
}: Props) {
  const router = useRouter();

  const [viewMode, setViewMode] =
    useState<"grid" | "list">("list");

  const [productType, setProductType] =
    useState<"SIMPLE" | "VARIANT">("SIMPLE");

  const [expandedRows, setExpandedRows] =
    useState<Record<string, boolean>>({});

  const {
    filteredProducts,
    summary,

    loading,
    refreshing,
    error,

    search,
    setSearch,
    status,
    setStatus,

    hasActiveFilters,
    resetFilters,

    loadProducts,

    handleToggleVariantActive,
    handleDeleteVariant,

    variantConfirmTarget,
    variantConfirmLoading,
    closeVariantConfirm,
    handleConfirmVariantDelete,

    confirmTarget,
    confirmAction,
    confirmLoading,
    openConfirm,
    closeConfirm,
    handleConfirm,
  } = useProducts({
    mode,
    tenantId,
    unitUuid,
    apiEndpoint,
    onSuccess,
    productType,
  });

  if (
    (mode === "TENANT" && !tenantId) ||
    (mode === "UNIT" && !unitUuid)
  ) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <GlassCard className="w-full max-w-md rounded-3xl p-8">
          <div className="flex flex-col items-center text-center">
            <div
              className="
                flex h-14 w-14 items-center justify-center
                rounded-2xl
                border border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Loader2
                size={25}
                className="animate-spin"
              />
            </div>

            <h3 className="mt-5 text-sm font-semibold text-[var(--fg)]">
              Memuat katalog produk
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Menyiapkan data produk dan konfigurasi unit.
            </p>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <GlassCard className="w-full max-w-md rounded-3xl p-8">
          <div className="flex flex-col items-center text-center">
            <div
              className="
                flex h-14 w-14 items-center justify-center
                rounded-2xl
                bg-red-50
                text-red-500
                dark:bg-red-950/30
                dark:text-red-400
              "
            >
              <AlertTriangle size={25} />
            </div>

            <h3 className="mt-5 text-sm font-semibold text-[var(--fg)]">
              Produk tidak dapat dimuat
            </h3>

            <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">
              {error}
            </p>

            <ActionButton
              className="mt-6"
              icon={<RefreshCw size={16} />}
              onClick={() => loadProducts()}
            >
              Coba Lagi
            </ActionButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  const hasProducts =
    filteredProducts.length > 0;

  return (
    <div className="w-full space-y-6 px-2 pb-32 md:px-4">
      <ProductHeader
        mode={mode}
        tenantId={tenantId}
        unitUuid={unitUuid}
        basePath={basePath}
        apiEndpoint={apiEndpoint}
        onRefresh={() => loadProducts(true)}
        productType={productType}
      />

      <ProductSummary
        summary={summary}
        productType={productType}
      />

      <ProductFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={resetFilters}
      />

      <RadioGroup
        name="product-type"
        value={productType}
        columns={2}
        showActiveBadge
        options={[
          {
            value: "SIMPLE",
            label: "Product Simple",
            shortLabel: "Simple",
            description: "Produk tanpa varian.",
            helper: "Satu SKU / konfigurasi.",
            icon: <Package size={19} />,
          },
          {
            value: "VARIANT",
            label: "Product Variant",
            shortLabel: "Variant",
            description: "Produk dengan varian.",
            helper: "Warna, ukuran, dimensi, dll.",
            icon: <Layers3 size={19} />,
          },
        ]}
        onChange={(value) => {
          if (
            value !== "SIMPLE" &&
            value !== "VARIANT"
          ) {
            return;
          }

          setProductType(value);
          setExpandedRows({});
        }}
      />

      {!hasProducts ? (
        <GlassCard className="rounded-3xl p-4">
          <EmptyState
            icon={
              hasActiveFilters ? (
                <Search className="h-10 w-10" />
              ) : (
                <Package className="h-10 w-10" />
              )
            }
            title={
              hasActiveFilters
                ? "Produk tidak ditemukan"
                : productType === "VARIANT"
                  ? "Belum ada product variant"
                  : "Belum ada product simple"
            }
            description={
              hasActiveFilters
                ? "Coba ubah kata kunci atau filter yang digunakan."
                : productType === "VARIANT"
                  ? "Tambahkan product variant pertama untuk mulai membangun katalog."
                  : "Tambahkan product simple pertama untuk mulai membangun katalog."
            }
          />
        </GlassCard>
      ) : viewMode === "grid" ? (
        <ProductGrid
          products={filteredProducts}
          basePath={basePath}
          onPublish={(product) =>
            openConfirm(
              product,
              product.is_published
                ? "unpublish"
                : "publish",
            )
          }
          onToggleActive={(product) =>
            openConfirm(
              product,
              "toggle",
            )
          }
          onDelete={(product) =>
            openConfirm(
              product,
              "delete",
            )
          }
        />
      ) : (
        <ProductTable
          products={filteredProducts}
          basePath={basePath}
          expandedRows={expandedRows}
          setExpandedRows={setExpandedRows}
          onPublish={(product) =>
            openConfirm(
              product,
              product.is_published
                ? "unpublish"
                : "publish",
            )
          }
          onToggleActive={(product) =>
            openConfirm(
              product,
              "toggle",
            )
          }
          onDelete={(product) =>
            openConfirm(
              product,
              "delete",
            )
          }
          onToggleVariantActive={
            handleToggleVariantActive
          }
          onDeleteVariant={
            handleDeleteVariant
          }
        />
      )}

      <ProductConfirmModal
        open={
          confirmTarget !== null ||
          variantConfirmTarget !== null
        }
        target={confirmTarget}
        variant={
          variantConfirmTarget
            ? variantConfirmTarget.product.variants?.find(
                (item) =>
                  item.id ===
                  variantConfirmTarget.variantId,
              ) ?? null
            : null
        }
        action={
          variantConfirmTarget
            ? "delete"
            : confirmAction
        }
        loading={
          variantConfirmTarget
            ? variantConfirmLoading
            : confirmLoading
        }
        onClose={
          variantConfirmTarget
            ? closeVariantConfirm
            : closeConfirm
        }
        onConfirm={
          variantConfirmTarget
            ? handleConfirmVariantDelete
            : handleConfirm
        }
      />

      <StickyActionCard
        icon={
          productType === "VARIANT" ? (
            <Layers3
              size={16}
              strokeWidth={1.8}
            />
          ) : (
            <Package
              size={16}
              strokeWidth={1.8}
            />
          )
        }
        title="Kelola produk"
        description="Tambahkan dan kelola produk katalog."
        action={
          <ActionButton
            variant="primary"
            icon={<Plus size={17} />}
            onClick={() =>
              router.push(
                `${basePath}/products/create`,
              )
            }
            size="sm"
          >
            Tambah Produk
          </ActionButton>
        }
      />
    </div>
  );
}