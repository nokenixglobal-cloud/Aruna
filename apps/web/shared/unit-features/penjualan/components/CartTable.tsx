"use client";

//=====================================================
// apps\web\shared\unit-features\penjualan\components\CartTable.tsx
//=====================================================

import {
  type ReactNode,
  useMemo,
  useState,
} from "react";

import clsx from "clsx";

import {
  ChevronDown,
  ChevronUp,
  Package,
  ReceiptText,
  Trash2,
} from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import {
  useTheme,
} from "@/components/ui/theme";

import { cn } from "@/lib/utils";

import {
  formatRupiah,
} from "../utils/currency";

import type {
  ProductUnit,
} from "../types/product";

/* =====================================================
 * TYPES
 * ===================================================== */

export type TableColumn<T = any> = {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  width?: string;
  sortable?: boolean;
  render?: (
    row: T,
    index: number,
  ) => ReactNode;
  className?: string;
};

type SortState = {
  key: string;
  direction: "asc" | "desc";
} | null;

type CartItem = {
  name: string | ReactNode;
  qty: number;
  unit?: string;
  price: number | string;

  units?: ProductUnit[];

  onQtyChange?: (
    val: number,
  ) => void;

  onUnitChange?: (
    unit: string,
  ) => void;

  onRemove?: () => void;
};

type CartTableProps<T = any> = {
  columns?: TableColumn<T>[];

  data?: T[];

  renderCell?: Record<
    string,
    (value: any) => React.ReactNode
  >;

  /** POS MODE */

  items?: CartItem[];

  showIndex?: boolean;
  indexOffset?: number;
  emptyText?: string;

  loading?: boolean;

  striped?: boolean;

  dense?: boolean;

  hoverable?: boolean;

  stickyHeader?: boolean;

  footer?: ReactNode;

  onRowClick?: (
    row: T,
    index: number,
  ) => void;
};

/* =====================================================
 * COMPONENT
 * ===================================================== */

export default function CartTable<T = any>({
  columns,
  data = [],
  items,
  showIndex = false,
  indexOffset = 0,
  emptyText = "Belum ada data",
  loading = false,
  striped = false,
  dense = false,
  hoverable = true,
  stickyHeader = false,
  footer,
  onRowClick,
}: CartTableProps<T>) {

  const {
    palette,
  } = useTheme();

  const [
    sort,
    setSort,
  ] = useState<SortState>(
    null,
  );

  const [
    showConfirm,
    setShowConfirm,
  ] = useState(false);

  const [
    selectedItem,
    setSelectedItem,
  ] = useState<CartItem | null>(
    null,
  );

  const safeData =
    Array.isArray(data)
      ? data
      : [];

  /* =====================================================
     SORT
  ===================================================== */

  const sortedData =
    useMemo(() => {

      if (
        !columns ||
        !sort
      ) {
        return safeData;
      }

      return [
        ...safeData,
      ].sort(
        (
          a: any,
          b: any,
        ) => {

          const av =
            a?.[sort.key];

          const bv =
            b?.[sort.key];

          if (
            av === bv
          ) {
            return 0;
          }

          const result =
            av > bv
              ? 1
              : -1;

          return sort.direction ===
            "asc"
            ? result
            : -result;
        },
      );

    }, [
      safeData,
      sort,
      columns,
    ]);

  /* =====================================================
     SORT HANDLER
  ===================================================== */

  const handleSort = (
    column: TableColumn<T>,
  ) => {

    if (!column.sortable) {
      return;
    }

    setSort(
      (
        current,
      ) => {

        if (
          current?.key !==
          column.key
        ) {
          return {
            key:
              column.key,
            direction:
              "asc",
          };
        }

        if (
          current.direction ===
          "asc"
        ) {
          return {
            key:
              column.key,
            direction:
              "desc",
          };
        }

        return null;
      },
    );
  };

  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {

    return (
      <div
        className="
          relative
          overflow-hidden
          rounded-[22px]
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          px-6
          py-12
        "
      >

        <div
          className="
            mx-auto
            flex
            max-w-xs
            flex-col
            items-center
            justify-center
            text-center
          "
        >

          <div
            className="
              mb-3
              flex
              h-11
              w-11
              animate-pulse
              items-center
              justify-center
              rounded-2xl
            "
            style={{
              background:
                `${palette.primary}12`,
              color:
                palette.primary,
            }}
          >
            <Package
              size={20}
            />
          </div>

          <p
            className="
              text-xs
              font-semibold
              text-[var(--fg)]
            "
          >
            Memuat data...
          </p>

          <p
            className="
              mt-1
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            Menyiapkan daftar transaksi
          </p>

        </div>

      </div>
    );
  }

  /* =====================================================
     GENERIC TABLE
  ===================================================== */

  if (columns) {

    if (
      sortedData.length === 0
    ) {

      return (
        <EmptyState
          icon={
            <ReceiptText
              size={22}
            />
          }
          text={
            emptyText
          }
          color={
            palette.primary
          }
        />
      );
    }

    return (
      <div
        className="
          overflow-hidden
          rounded-[22px]
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          text-[var(--fg)]
          shadow-sm
        "
      >

        <div
          className="
            overflow-x-auto
          "
        >

          <table
            className="
              w-full
              min-w-[640px]
              table-fixed
              text-sm
            "
          >

            <thead
              className={clsx(
                `
                  border-b
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                `,
                stickyHeader &&
                  `
                    sticky
                    top-0
                    z-20
                  `,
              )}
            >

              <tr>

                {showIndex && (

                  <th
                    className="
                      w-12
                      px-4
                      py-3
                      text-center
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-wider
                      text-[var(--text-soft)]
                    "
                  >
                    No
                  </th>

                )}

                {columns.map(
                  (
                    col,
                  ) => {

                    const active =
                      sort?.key ===
                      col.key;

                    return (

                      <th
                        key={
                          col.key
                        }
                        scope="col"
                        style={{
                          width:
                            col.width,
                        }}
                        className={cn(
                          `
                            px-4
                            py-3
                            text-[9px]
                            font-bold
                            uppercase
                            tracking-wider
                            text-[var(--text-soft)]
                          `,
                          col.align ===
                            "center" &&
                            "text-center",
                          col.align ===
                            "right" &&
                            "text-right",
                          col.sortable &&
                            `
                              cursor-pointer
                              select-none
                              hover:text-[var(--primary)]
                            `,
                          col.className,
                        )}
                        onClick={() =>
                          handleSort(
                            col,
                          )
                        }
                      >

                        <span
                          className="
                            inline-flex
                            items-center
                            gap-1.5
                          "
                        >

                          {col.label}

                          {col.sortable &&
                            active &&
                            (
                              sort.direction ===
                              "asc"
                                ? (
                                  <ChevronUp
                                    size={12}
                                    style={{
                                      color:
                                        palette.primary,
                                    }}
                                  />
                                )
                                : (
                                  <ChevronDown
                                    size={12}
                                    style={{
                                      color:
                                        palette.primary,
                                    }}
                                  />
                                )
                            )}

                        </span>

                      </th>

                    );
                  },
                )}

              </tr>

            </thead>


            <tbody>

              {sortedData.map(
                (
                  row,
                  i,
                ) => (

                  <tr
                    key={i}
                    onClick={() =>
                      onRowClick?.(
                        row,
                        i,
                      )
                    }
                    className={cn(
                      `
                        border-b
                        border-[var(--border-soft)]
                        text-[var(--fg)]
                        transition-colors
                        duration-150
                        last:border-b-0
                      `,
                      hoverable &&
                        `
                          cursor-pointer
                          hover:bg-[var(--surface-hover)]
                        `,
                      striped &&
                        i % 2 === 1 &&
                        `
                          bg-[var(--surface-soft)]/40
                        `,
                    )}
                  >

                    {showIndex && (

                      <td
                        className="
                          px-4
                          py-3
                          text-center
                          text-[10px]
                          font-medium
                          text-[var(--text-soft)]
                        "
                      >
                        {indexOffset + i + 1}
                      </td>

                    )}

                    {columns.map(
                      (
                        col,
                      ) => (

                        <td
                          key={
                            col.key
                          }
                          className={cn(
                            `
                              px-4
                              py-3
                              text-[var(--fg)]
                            `,
                            dense
                              ? "text-xs"
                              : "text-sm",
                            col.align ===
                              "center" &&
                              "text-center",
                            col.align ===
                              "right" &&
                              "text-right",
                          )}
                        >
                          {col.render
                            ? col.render(
                                row,
                                i,
                              )
                            : (row as any)?.[
                                col.key
                              ]}
                        </td>

                      ),
                    )}

                  </tr>

                ),
              )}

            </tbody>

          </table>

        </div>

        {footer && (

          <div
            className="
              border-t
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            {footer}
          </div>

        )}

      </div>
    );
  }

  /* =====================================================
     POS MODE
  ===================================================== */

  const isEmpty =
    !items ||
    items.length === 0;

  return (
    <>
      <div
        className="
          relative
          overflow-hidden
          rounded-[22px]
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          text-[var(--fg)]
          shadow-sm
        "
      >

        {/* ===============================================
            TABLE HEADER ACCENT
        =============================================== */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            left-0
            right-0
            top-0
            z-10
            h-0.5
          "
          style={{
            background:
              `linear-gradient(
                90deg,
                transparent,
                ${palette.primary},
                ${palette.accent},
                transparent
              )`,
          }}
        />


        <div
          className="
            overflow-x-auto
          "
        >

          <table
            className="
              w-full
              min-w-[720px]
              table-fixed
              text-sm
            "
          >

            <thead
              className={`
                ${
                  stickyHeader
                    ? `
                      sticky
                      top-0
                      z-20
                    `
                    : ""
                }

                border-b
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
              `}
            >

              <tr>

                <PosHeader
                  label="No"
                  align="center"
                  width="5.5%"
                />

                <PosHeader
                  label="Item"
                  align="left"
                  width="39%"
                />

                <PosHeader
                  label="Qty"
                  align="center"
                  width="11%"
                />

                <PosHeader
                  label="Satuan"
                  align="center"
                  width="11%"
                />

                <PosHeader
                  label="Harga"
                  align="right"
                  width="16.5%"
                />

                <PosHeader
                  label="Total"
                  align="right"
                  width="16.5%"
                />

              </tr>

            </thead>


            <tbody>

              {isEmpty ? (

                <tr>

                  <td
                    colSpan={6}
                    className="
                      px-6
                      py-12
                    "
                  >

                    <EmptyState
                      icon={
                        <ReceiptText
                          size={22}
                        />
                      }
                      text={
                        emptyText
                      }
                      color={
                        palette.primary
                      }
                      inline
                    />

                  </td>

                </tr>

              ) : (

                items.map(
                  (
                    item,
                    i,
                  ) => {

                    const price =
                      Number(
                        item.price ??
                          0,
                      );

                    const qty =
                      Number(
                        item.qty ??
                          0,
                      );

                    const lineTotal =
                      price *
                      qty;

                    const units =
                      Array.isArray(
                        item.units,
                      )
                        ? item.units
                        : [];

                    return (

                      <tr
                        key={i}
                        onDoubleClick={() => {

                          setSelectedItem(
                            item,
                          );

                          setShowConfirm(
                            true,
                          );

                        }}
                        className={cn(
                          `
                            group
                            border-b
                            border-[var(--border-soft)]
                            transition-all
                            duration-150
                            last:border-b-0
                          `,
                          hoverable &&
                            `
                              cursor-pointer
                              hover:bg-[var(--surface-hover)]
                            `,
                          striped &&
                            i % 2 === 1 &&
                            `
                              bg-[var(--surface-soft)]/40
                            `,
                        )}
                      >

                        {/* =================================
                            INDEX
                        ================================= */}

                        <td
                          className="
                            px-2
                            py-3
                            text-center
                            align-middle
                          "
                        >

                          <span
                            className="
                              inline-flex
                              h-6
                              w-6
                              items-center
                              justify-center
                              rounded-lg
                              text-[9px]
                              font-bold
                              text-[var(--text-soft)]
                              transition-colors
                              group-hover:text-[var(--primary)]
                            "
                          >
                            {i + 1}
                          </span>

                        </td>


                        {/* =================================
                            ITEM
                        ================================= */}

                        <td
                          className="
                            px-2
                            py-3
                            align-middle
                          "
                        >

                          <div
                            className="
                              flex
                              min-w-0
                              items-center
                              gap-2.5
                            "
                          >

                            <div
                              className="
                                flex
                                h-9
                                w-9
                                shrink-0
                                items-center
                                justify-center
                                rounded-xl
                                border
                                border-[var(--border-soft)]
                                bg-[var(--surface-soft)]
                                text-[var(--text-soft)]
                                transition-all
                                group-hover:border-[var(--primary)]/30
                                group-hover:text-[var(--primary)]
                              "
                            >
                              <Package
                                size={15}
                              />
                            </div>

                            <div
                              className="
                                min-w-0
                              "
                            >

                              <span
                                className="
                                  block
                                  truncate
                                  text-xs
                                  font-semibold
                                  text-[var(--fg)]
                                "
                                title={
                                  typeof item.name ===
                                  "string"
                                    ? item.name
                                    : undefined
                                }
                              >
                                {item.name}
                              </span>

                              <span
                                className="
                                  mt-0.5
                                  block
                                  text-[8px]
                                  uppercase
                                  tracking-wider
                                  text-[var(--text-soft)]
                                "
                              >
                                Item #{i + 1}
                              </span>

                            </div>

                          </div>

                        </td>


                        {/* =================================
                            QTY
                        ================================= */}

                        <td
                          className="
                            px-2
                            py-3
                            text-center
                            align-middle
                          "
                        >

                          <input
                            type="number"
                            min={1}
                            value={qty}
                            aria-label={`Jumlah ${typeof item.name === "string" ? item.name : "item"}`}
                            onChange={(
                              e,
                            ) => {

                              const val =
                                Number(
                                  e.target.value,
                                );

                              if (
                                !Number.isNaN(
                                  val,
                                ) &&
                                val >= 1
                              ) {
                                item.onQtyChange?.(
                                  val,
                                );
                              }

                            }}
                            className="
                              h-9
                              w-16
                              rounded-xl
                              border
                              border-[var(--border-soft)]
                              bg-[var(--surface-soft)]
                              px-1
                              text-center
                              text-xs
                              font-bold
                              text-[var(--fg)]
                              outline-none
                              transition-all

                              focus:border-[var(--primary)]
                              focus:bg-[var(--card)]
                              focus:ring-2
                              focus:ring-[var(--primary)]/15

                              hover:border-[var(--primary)]/40
                            "
                          />

                        </td>


                        {/* =================================
                            UNIT
                        ================================= */}

                        <td
                          className="
                            px-2
                            py-3
                            align-middle
                          "
                        >

                          <div
                            className="
                              min-w-[90px]
                            "
                          >

                            <SearchableSelect
                              value={
                                item.unit ??
                                ""
                              }
                              onChange={(
                                val,
                              ) =>
                                item.onUnitChange?.(
                                  String(
                                    val,
                                  ),
                                )
                              }
                              options={
                                units.map(
                                  (
                                    u,
                                    idx,
                                  ) => ({
                                    value:
                                      String(
                                        u.unit_id ||
                                          idx,
                                      ),
                                    label:
                                      u.name,
                                  }),
                                )
                              }
                            />

                          </div>

                        </td>


                        {/* =================================
                            PRICE
                        ================================= */}

                        <td
                          className="
                            px-3
                            py-3
                            text-right
                            align-middle
                          "
                        >

                          <span
                            className="
                              text-[10px]
                              font-medium
                              text-[var(--text-soft)]
                            "
                          >
                            {formatRupiah(
                              price,
                              {
                                prefix:
                                  false,
                              },
                            )}
                          </span>

                        </td>


                        {/* =================================
                            LINE TOTAL
                        ================================= */}

                        <td
                          className="
                            px-3
                            py-3
                            text-right
                            align-middle
                          "
                        >

                          <span
                            className="
                              text-xs
                              font-black
                              tracking-tight
                            "
                            style={{
                              color:
                                palette.primary,
                            }}
                          >
                            {formatRupiah(
                              lineTotal,
                              {
                                prefix:
                                  false,
                              },
                            )}
                          </span>

                        </td>

                      </tr>

                    );
                  },
                )

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* =====================================================
          DELETE CONFIRMATION
      ===================================================== */}

      <BaseModal
        open={
          showConfirm
        }
        onClose={() =>
          setShowConfirm(
            false,
          )
        }
        title="Hapus Item"
        size="sm"
      >

        <div
          className="
            space-y-4
          "
        >

          <div
            className="
              relative
              overflow-hidden
              rounded-2xl
              border
              border-[var(--danger)]/20
              bg-[var(--danger)]/5
              p-4
            "
          >

            <div
              className="
                flex
                items-start
                gap-3
              "
            >

              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--danger)]/10
                  text-[var(--danger)]
                "
              >
                <Trash2
                  size={17}
                />
              </div>

              <div>

                <p
                  className="
                    text-xs
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Hapus item dari keranjang?
                </p>

                <p
                  className="
                    mt-1
                    text-[10px]
                    leading-4
                    text-[var(--text-soft)]
                  "
                >
                  Item yang dihapus akan
                  dikeluarkan dari transaksi.
                </p>

              </div>

            </div>

          </div>


          {/* Selected item */}

          {selectedItem && (

            <div
              className="
                flex
                items-center
                gap-3
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-2.5
              "
            >

              <Package
                size={15}
                style={{
                  color:
                    palette.primary,
                }}
              />

              <div
                className="
                  min-w-0
                  flex-1
                "
              >

                <p
                  className="
                    truncate
                    text-xs
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  {selectedItem.name}
                </p>

                <p
                  className="
                    mt-0.5
                    text-[9px]
                    text-[var(--text-soft)]
                  "
                >
                  Qty {selectedItem.qty}
                </p>

              </div>

            </div>

          )}


          {/* Actions */}

          <div
            className="
              flex
              justify-end
              gap-2
            "
          >

            <ActionButton
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                setShowConfirm(
                  false,
                )
              }
            >
              Batal
            </ActionButton>

            <ActionButton
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {

                selectedItem?.onRemove?.();

                setShowConfirm(
                  false,
                );

                setSelectedItem(
                  null,
                );

              }}
            >
              <Trash2
                size={14}
              />

              Hapus
            </ActionButton>

          </div>

        </div>

      </BaseModal>
    </>
  );
}

/* =====================================================
 * POS HEADER
 * ===================================================== */

function PosHeader({
  label,
  align,
  width,
}: {
  label: string;
  align: "left" | "center" | "right";
  width: string;
}) {

  return (
    <th
      scope="col"
      style={{
        width,
      }}
      className={clsx(
        `
          px-2
          py-3
          text-[9px]
          font-bold
          uppercase
          tracking-[0.12em]
          text-[var(--text-soft)]
        `,
        align ===
          "center" &&
          "text-center",
        align ===
          "right" &&
          "text-right",
      )}
    >
      {label}
    </th>
  );
}

/* =====================================================
 * EMPTY STATE
 * ===================================================== */

function EmptyState({
  icon,
  text,
  color,
  inline = false,
}: {
  icon: ReactNode;
  text: string;
  color: string;
  inline?: boolean;
}) {

  return (
    <div
      className={cn(
        `
          flex
          flex-col
          items-center
          justify-center
          text-center
        `,
        inline
          ? "py-2"
          : "rounded-[22px] border border-[var(--border-soft)] bg-[var(--card)] py-12",
      )}
    >

      <div
        className="
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-2xl
        "
        style={{
          background:
            `${color}10`,
          color,
        }}
      >
        {icon}
      </div>

      <p
        className="
          mt-3
          text-xs
          font-semibold
          text-[var(--fg)]
        "
      >
        {text}
      </p>

      <p
        className="
          mt-1
          text-[9px]
          text-[var(--text-soft)]
        "
      >
        Belum ada item untuk ditampilkan.
      </p>

    </div>
  );
}

