//==========================================
//apps\web\components\ui\forms\DataTable.tsx
//==========================================
"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type DataTableColumn<Row> = {
  key: keyof Row | string;
  label: ReactNode;
  width?: number | string;
  align?: "left" | "center" | "right";
  headerClassName?: string;
  cellClassName?: string;
  render?: (row: Row, index: number) => ReactNode;
};

type DataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  data: Row[];
  getRowKey?: (row: Row, index: number) => string | number;
  onRowClick?: (row: Row, index: number) => void;
  minWidth?: number | string;
  emptyText?: string;
  loading?: boolean;
  footer?: ReactNode;
  className?: string;
  tableClassName?: string;
  rowClassName?: string | ((row: Row, index: number) => string);
  headerClassName?: string;
  headerVariant?: "theme" | "surface";
  stickyHeader?: boolean;
};

const alignment: Record<"left" | "center" | "right", string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export default function DataTable<Row>({
  columns,
  data,
  getRowKey,
  onRowClick,
  minWidth,
  emptyText = "Belum ada data",
  loading = false,
  footer,
  className,
  tableClassName,
  rowClassName,
  headerClassName,
  headerVariant = "theme",
  stickyHeader = false,
}: DataTableProps<Row>) {
  const rows = Array.isArray(data) ? data : [];

  return (
    <div className={cn("overflow-x-auto rounded-xl border border-[var(--border-soft)] bg-[var(--card)]", className)}>
      <table
        className={cn("w-full table-fixed border-collapse", tableClassName)}
        style={minWidth ? { minWidth: typeof minWidth === "number" ? `${minWidth}px` : minWidth } : undefined}
      >
        <colgroup>
          {columns.map((column, index) => (
            <col key={`${String(column.key)}-${index}`} style={column.width ? { width: typeof column.width === "number" ? `${column.width}px` : column.width } : undefined} />
          ))}
        </colgroup>
        <thead className={cn(
          headerVariant === "theme"
            ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
            : "bg-[var(--surface-soft)] text-[var(--fg)]",
          stickyHeader && "sticky top-0 z-10",
          headerClassName,
        )}>
          <tr className="border-b border-[var(--brand-primary)]/25 text-[9px] font-bold uppercase tracking-wider">
            {columns.map((column, index) => (
              <th
                key={`${String(column.key)}-${index}`}
                scope="col"
                className={cn("px-2 py-3", alignment[column.align ?? "left"], column.headerClassName)}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-soft)]">
          {loading ? (
            <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-[var(--text-soft)]">Memuat data…</td></tr>
          ) : rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-[var(--text-soft)]">{emptyText}</td></tr>
          ) : rows.map((row, rowIndex) => (
            <tr
              key={getRowKey ? getRowKey(row, rowIndex) : rowIndex}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? (event) => {
                const target = event.target as HTMLElement;
                if (target.closest("button, a, input, select, textarea, [role='button']")) return;
                onRowClick(row, rowIndex);
              } : undefined}
              onKeyDown={onRowClick ? (event) => {
                if ((event.key === "Enter" || event.key === " ") && event.target === event.currentTarget) {
                  event.preventDefault();
                  onRowClick(row, rowIndex);
                }
              } : undefined}
              className={cn(
                "align-middle transition-colors hover:bg-[var(--surface-soft)]/30",
                onRowClick && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-primary)]",
                typeof rowClassName === "function" ? rowClassName(row, rowIndex) : rowClassName,
              )}
            >
              {columns.map((column, columnIndex) => {
                const value = (row as unknown as Record<string, unknown>)[String(column.key)];
                return (
                  <td
                    key={`${String(column.key)}-${columnIndex}`}
                    className={cn("px-2 py-3", alignment[column.align ?? "left"], column.cellClassName)}
                  >
                    {column.render ? column.render(row, rowIndex) : value as ReactNode}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        {footer && <tfoot>{footer}</tfoot>}
      </table>
    </div>
  );
}
