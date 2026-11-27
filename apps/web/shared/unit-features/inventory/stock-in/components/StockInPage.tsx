//===================================================================
// apps\web\shared\unit-features\inventory\stock-in\StockInPage.tsx
//===================================================================

"use client";

import {
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StockInList from "./StockInList";
import StockInCreate from "./StockInCreate";

import { useStockIn } from "../hooks/useStockIn";

import type {
  StockInProps,
} from "../types/stock-in.types";

interface PageProps extends StockInProps {
  create?: boolean;
  backUrl?: string;
}

export default function StockInPage({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint = "/api/inventory/stock-in",
  onSuccess,
  create = false,
  backUrl,
}: PageProps) {
  const router = useRouter();
  const stockIn = useStockIn({
    mode,
    tenantId,
    unitUuid,
    apiEndpoint,
    onSuccess,
  });

  const contextUuid =
    mode === "TENANT"
      ? tenantId
      : unitUuid;

  if (!contextUuid) {
    return null;
  }

  if (create) {
    if (stockIn.loadingWarehouses) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center px-4">
          <GlassCard className="w-full max-w-md rounded-3xl p-8">
            <div className="flex flex-col items-center text-center">
              <Loader2
                size={28}
                className="animate-spin text-[var(--brand-primary)]"
              />

              <h3 className="mt-4 text-sm font-semibold text-[var(--fg)]">
                Memuat gudang
              </h3>

              <p className="mt-1 text-xs text-[var(--text-soft)]">
                Menyiapkan data gudang untuk Stock In.
              </p>
            </div>
          </GlassCard>
        </div>
      );
    }

    if (stockIn.error && stockIn.warehouses.length === 0) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center px-4">
          <GlassCard className="w-full max-w-md rounded-3xl p-8">
            <div className="flex flex-col items-center text-center">
              <AlertTriangle
                size={28}
                className="text-red-500"
              />

              <h3 className="mt-4 text-sm font-semibold text-[var(--fg)]">
                Gudang tidak dapat dimuat
              </h3>

              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                {stockIn.error}
              </p>

              <ActionButton
                className="mt-5"
                variant="outline"
                onClick={() =>
                  stockIn.refresh()
                }
              >
                Coba Lagi
              </ActionButton>
            </div>
          </GlassCard>
        </div>
      );
    }

    return (
      <div className="w-full px-2 pb-32 md:px-4">
        <StockInCreate
          mode={mode}
          tenantId={tenantId}
          unitUuid={unitUuid}
          backUrl={
            backUrl ||
            `/dashboard/${contextUuid}/persediaan/inventory/stock-in`
          }
          warehouses={
            stockIn.warehouses
          }
          loadingWarehouses={
            stockIn.loadingWarehouses
          }
          onSubmit={stockIn.submit}
          submitting={
            stockIn.submitting
          }
        />
      </div>
    );
  }

  if (stockIn.loading && stockIn.data.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <GlassCard className="w-full max-w-md rounded-3xl p-8">
          <div className="flex flex-col items-center text-center">
            <Loader2
              size={28}
              className="animate-spin text-[var(--brand-primary)]"
            />

            <h3 className="mt-4 text-sm font-semibold text-[var(--fg)]">
              Memuat Stock In
            </h3>

            <p className="mt-1 text-xs text-[var(--text-soft)]">
              Mengambil riwayat penerimaan inventory.
            </p>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (stockIn.error && stockIn.data.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <GlassCard className="w-full max-w-md rounded-3xl p-8">
          <div className="flex flex-col items-center text-center">
            <AlertTriangle
              size={28}
              className="text-red-500"
            />

            <h3 className="mt-4 text-sm font-semibold text-[var(--fg)]">
              Stock In tidak dapat dimuat
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              {stockIn.error}
            </p>

            <ActionButton
              className="mt-5"
              variant="outline"
              onClick={() =>
                stockIn.refresh()
              }
            >
              Coba Lagi
            </ActionButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 px-2 pb-32 md:px-4">
      <StockInList
        contextUuid={contextUuid}
        mode={mode}
        tenantId={tenantId}
        unitUuid={unitUuid}
        data={stockIn.data}
        warehouses={stockIn.warehouses}
        total={stockIn.meta.total}
        page={stockIn.meta.page}
        limit={stockIn.meta.limit}
        totalPages={stockIn.meta.total_pages}
        range={stockIn.range}
        onRangeChange={stockIn.setRange}
        warehouseId={stockIn.warehouseId}
        onWarehouseChange={stockIn.setWarehouseId}
        search={stockIn.search}
        onSearchChange={stockIn.setSearch}
        reason={stockIn.reason}
        onReasonChange={stockIn.setReason}
        onReset={stockIn.resetFilters}
        onPageChange={stockIn.setPage}
        onCreate={() =>
          router.push(
            `/dashboard/${contextUuid}/persediaan/inventory/stock-in/create`
          )
        }
        onRefresh={stockIn.refresh}
        loading={stockIn.loading}
        loadingWarehouses={stockIn.loadingWarehouses}
      />
    </div>
  );
}
