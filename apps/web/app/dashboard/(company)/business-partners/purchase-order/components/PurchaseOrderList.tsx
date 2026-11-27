//================================================================================
// apps\web\app\dashboard\(company)\business-partners\purchase-order\components\PurchaseOrderList.tsx
//================================================================================

"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  FileText,
  Plus,
  Search,
  Truck,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import EmptyState from "@/components/ui/common/EmptyState";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  PurchaseOrder,
} from "./PurchaseOrderFormDrawer";

/* =====================================================
   TYPES
===================================================== */

interface PurchaseOrderListProps {
  data: PurchaseOrder[];

  loading?: boolean;

  onDetail: (
    purchaseOrder: PurchaseOrder,
  ) => void;

  onEdit: (
    purchaseOrder: PurchaseOrder,
  ) => void;

  onDelete: (
    purchaseOrder: PurchaseOrder,
  ) => void;

  onCreate: () => void;
}

/* =====================================================
   HELPERS
===================================================== */

function numberValue(
  value:
    | string
    | number
    | null
    | undefined,
) {
  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

function formatCurrency(
  value:
    | string
    | number
    | null
    | undefined,
) {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    },
  ).format(
    numberValue(value),
  );
}

function formatDate(
  value?: string | null,
) {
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

  return new Intl.DateTimeFormat(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

function getStatusLabel(
  status?: string,
) {
  switch (status) {
    case "submitted":
      return "Diajukan";

    case "approved":
      return "Disetujui";

    case "rejected":
      return "Ditolak";

    case "completed":
      return "Selesai";

    case "cancelled":
      return "Dibatalkan";

    case "draft":
    default:
      return "Draft";
  }
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PurchaseOrderList({
  data,
  loading = false,
  onDetail,
  onEdit,
  onDelete,
  onCreate,
}: PurchaseOrderListProps) {
  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState("");

  const [expandedRows, setExpandedRows] =
    useState<
      Record<string, boolean>
    >({});

  /* ===================================================
     FILTER
  =================================================== */

  const filteredData =
    useMemo(() => {
      const keyword =
        search
          .trim()
          .toLowerCase();

      return data.filter(
        (purchaseOrder) => {
          if (
            keyword &&
            !(
              purchaseOrder.po_number
                ?.toLowerCase()
                .includes(
                  keyword,
                ) ||
              purchaseOrder.unit_uuid
                ?.toLowerCase()
                .includes(
                  keyword,
                ) ||
              purchaseOrder.supplier_uuid
                ?.toLowerCase()
                .includes(
                  keyword,
                )
            )
          ) {
            return false;
          }

          if (
            status &&
            purchaseOrder.status !==
              status
          ) {
            return false;
          }

          return true;
        },
      );
    }, [
      data,
      search,
      status,
    ]);

  /* ===================================================
     TOGGLE ROW
  =================================================== */

  const toggleRow = (
    uuid: string,
  ) => {
    setExpandedRows(
      (previous) => ({
        ...previous,
        [uuid]:
          !previous[uuid],
      }),
    );
  };

  /* ===================================================
     STATUS OPTIONS
  =================================================== */

  const statusOptions = [
    {
      value: "",
      label: "Semua Status",
    },
    {
      value: "draft",
      label: "Draft",
    },
    {
      value: "submitted",
      label: "Diajukan",
    },
    {
      value: "approved",
      label: "Disetujui",
    },
    {
      value: "rejected",
      label: "Ditolak",
    },
    {
      value: "completed",
      label: "Selesai",
    },
    {
      value: "cancelled",
      label: "Dibatalkan",
    },
  ];

  /* ===================================================
     EMPTY
  =================================================== */

  if (
    !loading &&
    data.length === 0
  ) {
    return (
      <GlassCard
        className="
          overflow-hidden
          p-0
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-[var(--border-soft)]
            px-4
            py-4
            sm:px-5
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
              Purchase Order
            </h2>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Belum ada purchase
              order.
            </p>
          </div>

          <ActionButton
            icon={Plus}
            onClick={onCreate}
          >
            Tambah PO
          </ActionButton>
        </div>

        <div className="p-5">
          <EmptyState
            title="Belum ada Purchase Order"
            description="Buat purchase order pertama untuk melakukan pembelian dari supplier."
          />
        </div>
      </GlassCard>
    );
  }

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <GlassCard
      className="
        overflow-hidden
        p-0
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          border-b
          border-[var(--border-soft)]
          px-4
          py-4
          sm:px-5
        "
      >
        <div
          className="
            flex
            flex-col
            gap-3
            lg:flex-row
            lg:items-center
            lg:justify-between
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
              Purchase Order
            </h2>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Kelola seluruh
              purchase order
              perusahaan.
            </p>
          </div>

          <ActionButton
            icon={Plus}
            onClick={onCreate}
          >
            Tambah PO
          </ActionButton>
        </div>

        {/* =================================================
            FILTER
        ================================================= */}

        <div
          className="
            mt-4
            grid
            grid-cols-1
            gap-2
            md:grid-cols-[1fr_220px]
          "
        >
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nomor PO, unit, atau supplier..."
          />

					<SearchableSelect
						value={status}
						onChange={(value) => {
							setStatus(
								Array.isArray(value)
									? value[0] ?? ""
									: value,
							);
						}}
						options={statusOptions}
						placeholder="Semua Status"
					/>
        </div>
      </div>

      {/* =================================================
          MOBILE / DESKTOP LIST
      ================================================= */}

      <div className="divide-y divide-[var(--border-soft)]">
        {filteredData.length ===
        0 ? (
          <div
            className="
              px-5
              py-12
              text-center
            "
          >
            <Search
              size={24}
              className="
                mx-auto
                text-[var(--text-soft)]
              "
            />

            <p
              className="
                mt-3
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Data tidak ditemukan
            </p>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Coba ubah kata kunci
              atau filter status.
            </p>
          </div>
        ) : (
          filteredData.map(
            (
              purchaseOrder,
            ) => {
              const uuid =
                purchaseOrder.purchase_order_uuid;

              const expanded =
                Boolean(
                  expandedRows[
                    uuid
                  ],
                );

              const itemCount =
                Array.isArray(
                  purchaseOrder.items,
                )
                  ? purchaseOrder.items
                      .length
                  : 0;

              return (
                <div
                  key={uuid}
                  className="
                    bg-[var(--surface)]
                  "
                >
                  {/* =================================================
                      MAIN ROW
                  ================================================= */}

                  <div
                    className="
                      px-4
                      py-4
                      sm:px-5
                    "
                  >
                    <div
                      className="
                        flex
                        items-start
                        gap-3
                      "
                    >
                      {/* EXPAND */}

                      <button
                        type="button"
                        onClick={() =>
                          toggleRow(
                            uuid,
                          )
                        }
                        className="
                          mt-1
                          flex
                          h-8
                          w-8
                          shrink-0
                          items-center
                          justify-center
                          rounded-lg
                          border
                          border-[var(--border-soft)]
                          bg-[var(--surface-soft)]
                          text-[var(--text-soft)]
                          transition-colors
                          hover:border-[var(--primary)]/30
                          hover:text-[var(--primary)]
                        "
                        aria-label={
                          expanded
                            ? "Tutup detail item"
                            : "Buka detail item"
                        }
                      >
                        {expanded ? (
                          <ChevronDown
                            size={15}
                          />
                        ) : (
                          <ChevronRight
                            size={15}
                          />
                        )}
                      </button>

                      {/* ICON */}

                      <div
                        className="
                          hidden
                          h-10
                          w-10
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          bg-[var(--brand-primary-soft)]
                          text-[var(--primary)]
                          sm:flex
                        "
                      >
                        <Truck
                          size={18}
                        />
                      </div>

                      {/* CONTENT */}

                      <div className="min-w-0 flex-1">
                        <div
                          className="
                            flex
                            flex-col
                            gap-2
                            sm:flex-row
                            sm:items-start
                            sm:justify-between
                          "
                        >
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                onDetail(
                                  purchaseOrder,
                                )
                              }
                              className="
                                text-left
                                text-sm
                                font-bold
                                text-[var(--fg)]
                                transition-colors
                                hover:text-[var(--primary)]
                              "
                            >
                              {purchaseOrder.po_number ||
                                "PO Tanpa Nomor"}
                            </button>

                            <div
                              className="
                                mt-1
                                flex
                                flex-wrap
                                items-center
                                gap-x-3
                                gap-y-1
                                text-[10px]
                                text-[var(--text-soft)]
                              "
                            >
                              <span className="inline-flex items-center gap-1">
                                <CalendarDays
                                  size={11}
                                />

                                {formatDate(
                                  purchaseOrder.po_date,
                                )}
                              </span>

                              <span>
                                {itemCount}{" "}
                                item
                              </span>
                            </div>
                          </div>

                          <StatusPill
                            status={
                              getStatusLabel(
                                purchaseOrder.status,
                              )
                            }
                          />
                        </div>

                        {/* META */}

                        <div
                          className="
                            mt-3
                            grid
                            grid-cols-1
                            gap-2
                            sm:grid-cols-2
                            lg:grid-cols-3
                          "
                        >
                          <div
                            className="
                              rounded-lg
                              bg-[var(--surface-soft)]
                              px-3
                              py-2
                            "
                          >
                            <p
                              className="
                                text-[9px]
                                font-semibold
                                uppercase
                                tracking-[0.1em]
                                text-[var(--text-soft)]
                              "
                            >
                              Unit Usaha
                            </p>

                            <p
                              className="
                                mt-0.5
                                truncate
                                text-xs
                                font-medium
                                text-[var(--fg)]
                              "
                              title={
                                purchaseOrder.unit_uuid
                              }
                            >
                              {
                                purchaseOrder.unit_uuid
                              }
                            </p>
                          </div>

                          <div
                            className="
                              rounded-lg
                              bg-[var(--surface-soft)]
                              px-3
                              py-2
                            "
                          >
                            <p
                              className="
                                text-[9px]
                                font-semibold
                                uppercase
                                tracking-[0.1em]
                                text-[var(--text-soft)]
                              "
                            >
                              Supplier
                            </p>

                            <p
                              className="
                                mt-0.5
                                truncate
                                text-xs
                                font-medium
                                text-[var(--fg)]
                              "
                              title={
                                purchaseOrder.supplier_uuid
                              }
                            >
                              {
                                purchaseOrder.supplier_uuid
                              }
                            </p>
                          </div>

                          <div
                            className="
                              rounded-lg
                              bg-[var(--brand-primary-soft)]
                              px-3
                              py-2
                            "
                          >
                            <p
                              className="
                                text-[9px]
                                font-semibold
                                uppercase
                                tracking-[0.1em]
                                text-[var(--text-soft)]
                              "
                            >
                              Grand Total
                            </p>

                            <p
                              className="
                                mt-0.5
                                text-sm
                                font-bold
                                text-[var(--primary)]
                              "
                            >
                              {formatCurrency(
                                purchaseOrder.grand_total,
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* ACTION */}

											<RowActionMenu
												onPreview={() =>
													onDetail(
														purchaseOrder,
													)
												}
												onEdit={() =>
													onEdit(
														purchaseOrder,
													)
												}
												onDelete={() =>
													onDelete(
														purchaseOrder,
													)
												}
											/>
                    </div>
                  </div>

                  {/* =================================================
                      EXPANDED ITEMS
                  ================================================= */}

                  {expanded && (
                    <div
                      className="
                        border-t
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                        px-4
                        py-4
                        sm:px-5
                      "
                    >
                      {itemCount >
                      0 ? (
                        <div className="space-y-2">
                          {(purchaseOrder.items ?? []).map(
                            (
                              item,
                              index,
                            ) => (
                              <div
                                key={`${item.product_id}-${index}`}
                                className="
                                  flex
                                  flex-col
                                  gap-2
                                  rounded-xl
                                  border
                                  border-[var(--border-soft)]
                                  bg-[var(--surface)]
                                  p-3
                                  sm:flex-row
                                  sm:items-center
                                  sm:justify-between
                                "
                              >
                                <div
                                  className="
                                    flex
                                    min-w-0
                                    items-center
                                    gap-3
                                  "
                                >
                                  <div
                                    className="
                                      flex
                                      h-8
                                      w-8
                                      shrink-0
                                      items-center
                                      justify-center
                                      rounded-lg
                                      bg-[var(--brand-primary-soft)]
                                      text-[var(--primary)]
                                    "
                                  >
                                    <FileText
                                      size={
                                        14
                                      }
                                    />
                                  </div>

                                  <div className="min-w-0">
                                    <p
                                      className="
                                        truncate
                                        text-xs
                                        font-semibold
                                        text-[var(--fg)]
                                      "
                                    >
                                      {item.product_name ||
                                        item.description ||
                                        `Product ${index + 1}`}
                                    </p>

                                    <p
                                      className="
                                        mt-0.5
                                        text-[10px]
                                        text-[var(--text-soft)]
                                      "
                                    >
                                      {numberValue(
                                        item.quantity,
                                      )}{" "}
                                      {item.unit ||
                                        ""}{" "}
                                      ×{" "}
                                      {formatCurrency(
                                        item.unit_price,
                                      )}
                                    </p>
                                  </div>
                                </div>

                                <div
                                  className="
                                    pl-11
                                    text-sm
                                    font-bold
                                    text-[var(--primary)]
                                    sm:pl-0
                                  "
                                >
                                  {formatCurrency(
                                    item.subtotal,
                                  )}
                                </div>
                              </div>
                            ),
                          )}
                        </div>
                      ) : (
                        <p
                          className="
                            text-center
                            text-xs
                            text-[var(--text-soft)]
                          "
                        >
                          Belum ada item.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            },
          )
        )}
      </div>
    </GlassCard>
  );
}