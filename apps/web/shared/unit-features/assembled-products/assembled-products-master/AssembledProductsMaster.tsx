//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-master\AssembledProductsMaster.tsx
//===============================================================================

"use client";

import {
  AlertTriangle,
  Layers,
  Loader2,
  PackageSearch,
  Plus,
  Sparkles,
} from "lucide-react";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import {
  useAssembledProductsMaster,
} from "./hooks/useAssembledProductsMaster";

import AssembledProductSummary from "./components/AssembledProductSummary";
import AssembledProductFilters from "./components/AssembledProductFilters";
import AssembledProductGrid from "./components/AssembledProductGrid";
import AssembledProductConfirmModal from "./components/AssembledProductConfirmModal";

import type {
  AssembledProductMasterProps,
} from "./types/assembledProductsMaster.types";

/* ============================================================
   PAGE
============================================================ */

export default function AssembledProductsMaster({
  mode,
  entityId,
  basePath,
  apiEndpoint,
}: AssembledProductMasterProps) {
  const router = useRouter();
  /* ==========================================================
     MASTER HOOK
  ========================================================== */

  const {
    items,
    filteredItems,
    summary,
    loading,
    error,
    search,
    status,
    onlyIncomplete,
    hasFilters,
    loadItems,
    openConfirm,
    closeConfirm,
    handleConfirm,
    confirmTarget,
    confirmAction,
    confirmLoading,
    setSearch,
    setStatus,
    setOnlyIncomplete,
    resetFilters,
  } = useAssembledProductsMaster({
    mode,
    entityId,
    apiEndpoint,
  });

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return (
      <div
        className="
          w-full
          px-3
          pb-20
          pt-4
          sm:px-4
        "
      >
        <GlassCard
          className="
            flex
            min-h-[420px]
            items-center
            justify-center
            rounded-3xl
          "
        >
          <div
            className="
              flex
              flex-col
              items-center
              text-center
            "
          >
            <IconWrapper
              icon={Loader2}
              variant="primary"
              size={22}
              className="animate-spin"
            />

            <p
              className="
                mt-4
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Memuat produk rakitan
            </p>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Menyiapkan data{" "}
              {mode === "TENANT"
                ? "tenant"
                : "unit usaha"}...
            </p>
          </div>
        </GlassCard>
      </div>
    );
  }

  /* ==========================================================
     ERROR
  ========================================================== */

  if (error) {
    return (
      <div
        className="
          w-full
          px-3
          pb-20
          pt-4
          sm:px-4
        "
      >
        <GlassCard
          className="
            flex
            min-h-[420px]
            items-center
            justify-center
            rounded-3xl
            p-6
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
              icon={AlertTriangle}
              variant="danger"
              size={24}
              className="
                h-14
                w-14
                rounded-2xl
              "
            />

            <h2
              className="
                mt-5
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Gagal memuat produk rakitan
            </h2>

            <p
              className="
                mt-2
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              {error}
            </p>

            <ActionButton
              className="mt-5"
              variant="primary"
              onClick={loadItems}
            >
              Coba Lagi
            </ActionButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      <PageHeader
        title="Produk Rakitan"
        subtitle="Kelola template jasa & produk custom berbasis komponen."
        icon={<Layers size={22} />}
        gradient
        className="mt-6"
      />

      <AssembledProductSummary
        summary={summary}
      />

      <AssembledProductFilters
        search={search}
        status={status}
        onlyIncomplete={onlyIncomplete}
        resultCount={filteredItems.length}
        hasFilters={hasFilters}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
        onOnlyIncompleteChange={setOnlyIncomplete}
        onReset={resetFilters}
      />

      {filteredItems.length >
        0 && (
        <div
          className="
            flex
            items-center
            justify-between
            gap-4
          "
        >
          <div>
            <h2
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Daftar Produk Rakitan
            </h2>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              {filteredItems.length}{" "}
              produk ditampilkan
            </p>
          </div>

          <div
            className="
              hidden
              items-center
              gap-2
              text-[10px]
              font-medium
              text-[var(--text-soft)]
              sm:flex
            "
          >
            <Layers size={13} />

            {summary.totalComponents.toLocaleString(
              "id-ID",
            )}{" "}
            total komponen
          </div>
        </div>
      )}

      {filteredItems.length ===
      0 ? (
        <GlassCard
          className="
            rounded-3xl
            p-4
            md:p-6
          "
        >
          <EmptyState
            icon={
              <PackageSearch className="h-10 w-10" />
            }
            title={
              items.length ===
              0
                ? "Belum ada produk rakitan"
                : "Tidak ada hasil"
            }
            description={
              items.length ===
              0
                ? "Produk rakitan digunakan untuk jasa & produk custom."
                : "Coba ubah kata pencarian atau filter yang digunakan."
            }
          />

          {items.length >
            0 && (
            <div className="mt-4 flex justify-center">
              <ActionButton
                variant="outline"
                onClick={
                  resetFilters
                }
              >
                Reset Filter
              </ActionButton>
            </div>
          )}
        </GlassCard>
      ) : (
        <AssembledProductGrid
          items={filteredItems}
          onEdit={(product) =>
            router.push(
              `${basePath}/assembled-products/${product.id}/edit`,
            )
          }
          onPreview={(product) =>
            router.push(
              `${basePath}/assembled-products/${product.id}/preview`,
            )
          }
          onPublish={(product) =>
            openConfirm(
              product,
              product.is_published
                ? "unpublish"
                : "publish",
            )
          }
          onToggle={(product) =>
            openConfirm(product, "toggle")
          }
          onDelete={(product) =>
            openConfirm(product, "delete")
          }
        />
      )}
      <StickyActionCard
        icon={
          <Sparkles
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Kelola produk rakitan"
        description="Tambahkan dan kelola template produk rakitan berbasis komponen."
        action={
          <ActionButton
            icon={Plus}
            onClick={() =>
              router.push(
                `${basePath}/assembled-products/create`,
              )
            }
            disabled={loading}
            size="sm"
          >
            Tambah Produk Rakitan
          </ActionButton>
        }
      />
          <AssembledProductConfirmModal
            target={confirmTarget}
            action={confirmAction}
            loading={confirmLoading}
            onClose={closeConfirm}
            onConfirm={handleConfirm}
          />
    </div>
  );
}