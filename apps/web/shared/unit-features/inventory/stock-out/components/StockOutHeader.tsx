//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\components\StockOutHeader.tsx
//===================================================================

"use client";

import {
  ArrowLeft,
  ArrowUpFromLine,
  CalendarDays,
  ClipboardList,
  PackageSearch,
  RefreshCcw,
  Warehouse,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import type {
  StockOutMovement,
  StockOutWarehouse,
} from "../types/stock-out.types";

interface StockOutHeaderProps {
  contextUuid: string;
  onRefresh: () => void;
  refreshing?: boolean;

  data: StockOutMovement[];
  total: number;
  warehouses: StockOutWarehouse[];
}

export default function StockOutHeader({
  contextUuid,
  onRefresh,
  refreshing = false,
  data,
  total,
  warehouses,
}: StockOutHeaderProps) {
  const router = useRouter();

  const createUrl =
    `/dashboard/${contextUuid}/persediaan/inventory/stock-out/create`;

  const totalQuantity = data.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0),
    0
  );

  const today = new Date()
    .toISOString()
    .slice(0, 10);

  const todayTransaction =
    data.filter((item) =>
      String(item.movement_date).startsWith(
        today
      )
    ).length;

  return (
    <>
      <PageHeader
        title="Stock Out"
        subtitle="Kelola seluruh pengeluaran barang dari inventory."
        icon={
          <ArrowUpFromLine size={24} />
        }
        gradient
        className="mt-3"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ActionButton
              variant="outline"
              icon={
                <RefreshCcw
                  size={17}
                  className={
                    refreshing
                      ? "animate-spin"
                      : undefined
                  }
                />
              }
              onClick={onRefresh}
              disabled={refreshing}
            >
              Refresh
            </ActionButton>

            <ActionButton
              variant="outline"
              icon={
                <ArrowLeft size={18} />
              }
              onClick={() => router.back()}
            >
              Kembali
            </ActionButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={ClipboardList}
          label="Total Transaksi"
          value={total}
        />

        <SummaryCard
          icon={PackageSearch}
          label="Qty Halaman"
          value={totalQuantity}
        />

        <SummaryCard
          icon={CalendarDays}
          label="Hari Ini"
          value={todayTransaction}
        />

        <SummaryCard
          icon={Warehouse}
          label="Gudang Aktif"
          value={warehouses.length}
        />
      </div>
    </>
  );
}

