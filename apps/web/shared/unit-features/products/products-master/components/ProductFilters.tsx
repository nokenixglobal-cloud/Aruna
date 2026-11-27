//====================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ProductFilters.tsx
//====================================================================================

"use client";

import {
  Filter,
  LayoutGrid,
  List,
  RotateCcw,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import ViewModeButton from "./ViewModeButton";

interface ProductFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;

  status: string;
  onStatusChange: (value: string) => void;

  viewMode: "grid" | "list";
  onViewModeChange: (value: "grid" | "list") => void;

  onReset: () => void;
}

export default function ProductFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  viewMode,
  onViewModeChange,
  onReset,
}: ProductFiltersProps) {
  const hasFilter = Boolean(search || status);

  return (
    <GlassCard className="overflow-hidden rounded-2xl">
      <div className="p-3 md:p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* ==================================================
              FILTER IDENTITY
          ================================================== */}

          <div className="flex shrink-0 items-center gap-2.5 lg:w-[180px]">
            <div
              className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-xl
                border
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
              style={{
                borderColor: "var(--brand-primary-soft)",
              }}
            >
              <Filter size={16} strokeWidth={2.2} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-bold text-[var(--fg)]">
                  Filter Katalog
                </h3>

                {hasFilter && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{
                      background: "var(--brand-primary)",
                      boxShadow:
                        "0 0 7px color-mix(in srgb, var(--brand-primary) 45%, transparent)",
                    }}
                  />
                )}
              </div>

              <p className="mt-0.5 truncate text-[10px] font-medium text-[var(--text-soft)]">
                Cari & filter produk
              </p>
            </div>
          </div>

          {/* ==================================================
              SEARCH + STATUS
          ================================================== */}

          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            {/* SEARCH */}

            <div className="w-full sm:w-[270px] lg:w-[300px] xl:w-[330px]">
              <SearchInput
                placeholder="Cari nama produk..."
                value={search}
                onChange={onSearchChange}
              />
            </div>

            {/* STATUS */}

            <div className="w-full sm:w-[155px] lg:w-[165px]">
              <SearchableSelect
                placeholder="Status"
                value={status}
                onChange={(value) =>
                  onStatusChange(value as string)
                }
                options={[
                  {
                    label: "Semua Status",
                    value: "",
                  },
                  {
                    label: "Aktif",
                    value: "aktif",
                  },
                  {
                    label: "Nonaktif",
                    value: "nonaktif",
                  },
                  {
                    label: "Draft",
                    value: "draft",
                  },
                ]}
              />
            </div>

            {/* Flexible breathing space */}

            <div className="hidden min-w-0 flex-1 lg:block" />
          </div>

          {/* ==================================================
              ACTION CONTROLS
          ================================================== */}

          <div className="flex shrink-0 items-center gap-2">
            {/* VIEW MODE */}

            <div
              className="
                flex h-10
                items-center
                gap-1
                rounded-xl
                border
                p-1
              "
              style={{
                borderColor: "var(--border-soft)",
                background: "var(--surface-soft)",
              }}
            >
              <ViewModeButton
                active={viewMode === "grid"}
                icon={
                  <LayoutGrid
                    size={15}
                    strokeWidth={2}
                  />
                }
                label="Grid"
                onClick={() =>
                  onViewModeChange("grid")
                }
              />

              <ViewModeButton
                active={viewMode === "list"}
                icon={
                  <List
                    size={15}
                    strokeWidth={2}
                  />
                }
                label="List"
                onClick={() =>
                  onViewModeChange("list")
                }
              />
            </div>

            {/* RESET */}

            <button
              type="button"
              onClick={onReset}
              disabled={!hasFilter}
              title="Reset filter"
              aria-label="Reset filter"
              className="
                group
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl
                border
                text-[var(--text-soft)]
                transition-all
                duration-200
                hover:border-[var(--brand-primary-soft)]
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--brand-primary)]
                disabled:cursor-not-allowed
                disabled:opacity-30
                disabled:hover:border-[var(--border-soft)]
                disabled:hover:bg-[var(--surface-soft)]
                disabled:hover:text-[var(--text-soft)]
              "
              style={{
                borderColor: "var(--border-soft)",
                background: "var(--surface-soft)",
              }}
            >
              <RotateCcw
                size={15}
                strokeWidth={2}
                className="
                  transition-transform
                  duration-300
                  group-hover:rotate-[-35deg]
                "
              />
            </button>
          </div>
        </div>

        {/* ==================================================
            ACTIVE FILTER INDICATOR
        ================================================== */}

        {hasFilter && (
          <div
            className="
              mt-2.5
              flex
              items-center
              gap-2
              border-t
              pt-2.5
            "
            style={{
              borderColor: "var(--border-soft)",
            }}
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{
                background: "var(--brand-primary)",
              }}
            />

            <span className="text-[10px] font-semibold text-[var(--text-soft)]">
              Filter aktif
            </span>

            {search && (
              <span
                className="
                  max-w-[180px]
                  truncate
                  rounded-md
                  px-1.5
                  py-0.5
                  text-[10px]
                  font-semibold
                "
                style={{
                  background: "var(--brand-primary-soft)",
                  color: "var(--brand-primary)",
                }}
              >
                {search}
              </span>
            )}

            {status && (
              <span
                className="
                  rounded-md
                  border
                  px-1.5
                  py-0.5
                  text-[10px]
                  font-semibold
                "
                style={{
                  borderColor: "var(--border-soft)",
                  background: "var(--surface-soft)",
                  color: "var(--fg)",
                }}
              >
                {status === "aktif"
                  ? "Aktif"
                  : status === "nonaktif"
                    ? "Nonaktif"
                    : "Draft"}
              </span>
            )}
          </div>
        )}
      </div>
    </GlassCard>
  );
}