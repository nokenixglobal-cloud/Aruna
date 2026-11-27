//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/components/StockOpnameTable.tsx
//=================================================================================

"use client";

import React from "react";
import {
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, {
  type TableColumn,
} from "@/shared/unit-features/penjualan/components/CartTable";

import type {
  StockOpname,
} from "../types/stock-opname.types";

type StockOpnameTableProps = {
  data: StockOpname[];

  loading?: boolean;
  submitting?: boolean;

  onView?: (
    opname: StockOpname,
  ) => void;

  onEdit?: (
    opname: StockOpname,
  ) => void;

  onFinalize?: (
    opname: StockOpname,
  ) => void;

  onDelete?: (
    opname: StockOpname,
  ) => void;
};

const formatDate = (
  value?: string,
) => {
  if (!value) {
    return "-";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return date.toLocaleDateString(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );
};

const formatNumber = (
  value: number,
) =>
  new Intl.NumberFormat(
    "id-ID",
    {
      maximumFractionDigits: 3,
    },
  ).format(value);

const getStatusClass = (
  status: string,
) => {
  switch (status) {
    case "finalized":
      return "bg-emerald-500/10 text-emerald-400";

    case "draft":
    default:
      return "bg-amber-500/10 text-amber-400";
  }
};

const getStatusLabel = (
  status: string,
) => {
  switch (status) {
    case "finalized":
      return "Finalized";

    case "draft":
      return "Draft";

    default:
      return status || "-";
  }
};

export default function StockOpnameTable({
  data,
  loading = false,
  submitting = false,
  onView,
  onEdit,
  onFinalize,
  onDelete,
}: StockOpnameTableProps) {
  const columns: TableColumn<StockOpname>[] = [
    {
      key: "opname_date",
      label: "Tanggal",
      width: "16%",
      render: (opname) => (
        <div>
          <div className="text-sm font-medium text-[var(--fg)]">
            {formatDate(
              opname.opname_date,
            )}
          </div>

          <div className="mt-1 text-xs text-[var(--text-soft)]">
            {opname.id.slice(
              0,
              8,
            )}
            ...
          </div>
        </div>
      ),
    },

    {
      key: "warehouse_id",
      label: "Warehouse",
      width: "18%",
      render: (opname) => (
        <span className="text-sm text-[var(--text-muted)]">
          {opname.warehouse_id}
        </span>
      ),
    },

    {
      key: "items",
      label: "Item",
      width: "10%",
      render: (opname) => {
        const items =
          opname.items ?? [];

        return (
          <span className="text-sm text-[var(--text-muted)]">
            {items.length} item
          </span>
        );
      },
    },

    {
      key: "difference",
      label: "Selisih",
      align: "right",
      width: "14%",
      render: (opname) => {
        const items =
          opname.items ?? [];

        const totalDifference =
          items.reduce(
            (
              sum,
              item,
            ) =>
              sum +
              Number(
                item.difference_qty ??
                  Number(
                    item.counted_qty,
                  ) -
                    Number(
                      item.system_qty,
                    ),
              ),
            0,
          );

        return (
          <span
            className={
              totalDifference > 0
                ? "text-emerald-400"
                : totalDifference < 0
                  ? "text-red-400"
                  : "text-[var(--text-soft)]"
            }
          >
            {totalDifference > 0
              ? "+"
              : ""}
            {formatNumber(
              totalDifference,
            )}
          </span>
        );
      },
    },

    {
      key: "status",
      label: "Status",
      align: "center",
      width: "14%",
      render: (opname) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
            opname.status,
          )}`}
        >
          {getStatusLabel(
            opname.status,
          )}
        </span>
      ),
    },

    {
      key: "actions",
      label: "Aksi",
      align: "right",
      width: "20%",
      render: (opname) => (
        <div className="flex justify-end gap-1">
          {onView && (
            <ActionButton
              type="button"
              variant="ghost"
              size="xs"
              icon={Eye}
              onClick={() =>
                onView(opname)
              }
              title="Lihat"
              className="
                h-8
                min-h-8
                w-8
                rounded-lg
                p-0
                text-white/50
                hover:bg-white/10
                hover:text-white
              "
            />
          )}

          {opname.status ===
            "draft" &&
            onEdit && (
              <ActionButton
                type="button"
                variant="ghost"
                size="xs"
                icon={Pencil}
                disabled={
                  submitting
                }
                onClick={() =>
                  onEdit(opname)
                }
                title="Edit"
                className="
                  h-8
                  min-h-8
                  w-8
                  rounded-lg
                  p-0
                  text-blue-400/70
                  hover:bg-blue-500/10
                  hover:text-blue-400
                "
              />
            )}

          {opname.status ===
            "draft" &&
            onFinalize && (
              <ActionButton
                type="button"
                variant="ghost"
                size="xs"
                icon={CheckCircle2}
                disabled={
                  submitting
                }
                onClick={() =>
                  onFinalize(
                    opname,
                  )
                }
                title="Finalisasi"
                className="
                  h-8
                  min-h-8
                  w-8
                  rounded-lg
                  p-0
                  text-emerald-400/70
                  hover:bg-emerald-500/10
                  hover:text-emerald-400
                "
              />
            )}

          {opname.status ===
            "draft" &&
            onDelete && (
              <ActionButton
                type="button"
                variant="ghost"
                size="xs"
                icon={Trash2}
                disabled={
                  submitting
                }
                onClick={() =>
                  onDelete(opname)
                }
                title="Hapus"
                className="
                  h-8
                  min-h-8
                  w-8
                  rounded-lg
                  p-0
                  text-red-400/70
                  hover:bg-red-500/10
                  hover:text-red-400
                "
              />
            )}
        </div>
      ),
    },
  ];

  return (
    <GlassCard className="overflow-hidden">
      {loading ? (
        <CartTable<StockOpname>
          columns={columns}
          data={[]}
          loading
          showIndex
        />
      ) : data.length === 0 ? (
        <EmptyState
          title="Belum ada data stock opname"
          description="Data stock opname akan tampil di sini setelah dibuat."
          icon={
            <CheckCircle2
              size={48}
              strokeWidth={1.5}
            />
          }
        />
      ) : (
        <CartTable<StockOpname>
          columns={columns}
          data={data}
          showIndex
          hoverable
          stickyHeader
          emptyText="Belum ada data stock opname."
        />
      )}
    </GlassCard>
  );
}