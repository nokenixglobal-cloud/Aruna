//==================================================================
// apps\web\shared\unit-features\pesanan\components\OrderRow.tsx
//==================================================================

"use client";

import React from "react";

import {
  ChevronDown,
  ChevronRight,
  Receipt,
} from "lucide-react";

import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import type {
  Order,
} from "../types/Orders.types";

import {
  formatOrderDate,
  formatRupiah,
} from "../utils/orders.utils";

//==================================================================
// PROPS
//==================================================================

export type OrderRowProps = {
  order: Order;

  isExpanded: boolean;

  onToggle: () => void;

  onPreview: () => void;

  onEdit: () => void;

  onDelete: () => void;

  onSendToKasir: () => void;
};

//==================================================================
// COMPONENT
//==================================================================

export default function OrderRow({
  order,
  isExpanded,
  onToggle,
  onPreview,
  onEdit,
  onDelete,
  onSendToKasir,
}: OrderRowProps) {
  return (
    <React.Fragment>
      {/* ==========================================================
          MAIN ROW
      ========================================================== */}

      <tr
        className="
          border-b
          border-white/5
          transition
          hover:bg-white/5
        "
      >
        {/* ========================================================
            AKSI
        ======================================================== */}

        <td className="px-3 py-3">
          <div
            className="
              flex
              items-center
              gap-2
            "
          >
            <button
              type="button"
              aria-label={
                isExpanded
                  ? "Tutup detail order"
                  : "Lihat detail order"
              }
              title={
                isExpanded
                  ? "Tutup detail"
                  : "Lihat detail"
              }
              onClick={onToggle}
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-lg
                transition
                hover:bg-[var(--surface-soft)]
              "
            >
              {isExpanded ? (
                <ChevronDown
                  size={16}
                />
              ) : (
                <ChevronRight
                  size={16}
                />
              )}
            </button>

            <RowActionMenu
              onPreview={onPreview}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        </td>

        {/* ========================================================
            ORDER
        ======================================================== */}

        <td
          className="
            whitespace-nowrap
            px-3
            py-3
            font-semibold
          "
        >
          <div
            className="
              flex
              items-center
              gap-2
            "
          >
            <Receipt
              size={15}
              className="
                shrink-0
                text-[var(--brand-primary)]
              "
            />

            <span>
              {order.order_number ||
                "-"}
            </span>
          </div>
        </td>

        {/* ========================================================
            CUSTOMER
        ======================================================== */}

        <td className="px-3 py-3">
          <div
            className="
              max-w-[180px]
              truncate
            "
            title={
              order.customer_name ||
              undefined
            }
          >
            {order.customer_name ||
              "Umum"}
          </div>
        </td>

        {/* ========================================================
            PIC
        ======================================================== */}

        <td className="px-3 py-3">
          <div
            className="
              max-w-[150px]
              truncate
            "
            title={
              order.pic_name ||
              undefined
            }
          >
            {order.pic_name ||
              "-"}
          </div>
        </td>

        {/* ========================================================
            DEADLINE
        ======================================================== */}

        <td
          className="
            whitespace-nowrap
            px-3
            py-3
            text-xs
          "
        >
          <div>
            {formatOrderDate(
              order.pickup_date,
            )}
          </div>

          {order.pickup_time && (
            <div
              className="
                mt-0.5
                text-[var(--text-soft)]
              "
            >
              {order.pickup_time}
            </div>
          )}
        </td>

        {/* ========================================================
            TOTAL
        ======================================================== */}

        <td
          className="
            whitespace-nowrap
            px-3
            py-3
            font-semibold
            text-emerald-400
          "
        >
          {formatRupiah(
            order.total_amount,
          )}
        </td>

        {/* ========================================================
            PAYMENT
        ======================================================== */}

        <td className="px-3 py-3">
          <StatusPill
            status={
              order.payment_status
            }
          />
        </td>

        {/* ========================================================
            PRODUCTION
        ======================================================== */}

        <td className="px-3 py-3">
          <StatusPill
            status={
              order.production_status
            }
          />
        </td>

        {/* ========================================================
            ORDER STATUS
        ======================================================== */}

        <td className="px-3 py-3">
          {order.status ===
          "draft" ? (
            <button
              type="button"
              onClick={
                onSendToKasir
              }
              title="Kirim ke kasir"
            >
              <StatusPill
                status={
                  order.status
                }
              />
            </button>
          ) : (
            <StatusPill
              status={
                order.status
              }
            />
          )}
        </td>
      </tr>

      {/* ==========================================================
          EXPANDED ITEMS
      ========================================================== */}

      {isExpanded && (
        <OrderItems
          order={order}
        />
      )}
    </React.Fragment>
  );
}

//==================================================================
// ORDER ITEMS
//==================================================================

function OrderItems({
  order,
}: {
  order: Order;
}) {
  if (!order.items.length) {
    return (
      <tr
        className="
          border-b
          border-white/5
          bg-white/5
          text-xs
        "
      >
        <td
          colSpan={9}
          className="
            py-3
            pl-14
            text-[var(--text-soft)]
          "
        >
          Tidak ada item pada
          pesanan ini.
        </td>
      </tr>
    );
  }

  return (
    <>
      {order.items.map(
        (item) => (
          <tr
            key={item.id}
            className="
              border-b
              border-white/5
              bg-white/5
              text-xs
            "
          >
            <td
              className="
                py-2
                pl-14
                font-medium
              "
            >
              {item.name ||
                "-"}
            </td>

            <td className="py-2">
              x{item.quantity}
            </td>

            <td className="py-2">
              {formatRupiah(
                item.base_price,
              )}
            </td>

            <td className="py-2">
              {formatRupiah(
                item.total_price,
              )}
            </td>

            <td className="py-2">
              {item.product_type ||
                "-"}
            </td>

            <td className="py-2">
              {item.assembled_spec
                ? "Assembled"
                : "-"}
            </td>

            <td
              colSpan={3}
            />
          </tr>
        ),
      )}
    </>
  );
}