//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-master\components\AssembledProductFilters.tsx
//===============================================================================

"use client";

import {
  PackageSearch,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import ActionBar from "@/components/ui/common/ActionBar";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";

import type {
  AssembledProductStatus,
} from "../types/assembledProductsMaster.types";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductFiltersProps = {
  search: string;
  status: AssembledProductStatus;
  onlyIncomplete: boolean;

  resultCount: number;

  hasFilters: boolean;

  onSearchChange: (
    value: string,
  ) => void;

  onStatusChange: (
    value: string,
  ) => void;

  onOnlyIncompleteChange: (
    value: boolean,
  ) => void;

  onReset: () => void;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductFilters({
  search,
  status,
  onlyIncomplete,
  resultCount,
  hasFilters,
  onSearchChange,
  onStatusChange,
  onOnlyIncompleteChange,
  onReset,
}: AssembledProductFiltersProps) {
  return (
    <GlassCard
      className="
        overflow-visible
        rounded-3xl
        p-4
        md:p-5
      "
    >
      <div
        className="
          mb-4
          flex
          items-start
          gap-3
        "
      >
        <IconWrapper
          icon={PackageSearch}
          variant="primary"
          size={17}
        />

        <div className="min-w-0">
          <h2
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Filter Produk Rakitan
          </h2>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            Cari dan saring produk berdasarkan
            status serta kelengkapan komponen.
          </p>
        </div>
      </div>

      <ActionBar>
        <SearchInput
          placeholder="Cari produk rakitan..."
          value={search}
          onChange={
            onSearchChange
          }
        />

        <SearchableSelect
          placeholder="Status"
          value={status}
          onChange={(value) =>
            onStatusChange(
              String(value),
            )
          }
          options={[
            {
              label: "Semua",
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

        <CheckboxFilterItem
          label="Belum ada komponen"
          checked={
            onlyIncomplete
          }
          onChange={
            onOnlyIncompleteChange
          }
        />
      </ActionBar>

      <div
        className="
          mt-4
          flex
          flex-wrap
          items-center
          justify-between
          gap-3
          border-t
          border-[var(--border-soft)]
          pt-4
        "
      >
        <div
          className="
            flex
            flex-wrap
            items-center
            gap-2
          "
        >
          <StatusPill
            status="info"
            size="xs"
            variant="soft"
            label={`${resultCount} hasil`}
          />

          {search && (
            <StatusPill
              status="info"
              size="xs"
              variant="soft"
              label={`Pencarian: ${search}`}
            />
          )}

          {onlyIncomplete && (
            <StatusPill
              status="warning"
              size="xs"
              variant="soft"
              label="Tanpa komponen"
            />
          )}

          {status && (
            <StatusPill
              status={
                status === "aktif"
                  ? "success"
                  : status ===
                      "nonaktif"
                    ? "danger"
                    : "warning"
              }
              size="xs"
              variant="soft"
              label={
                status === "aktif"
                  ? "Aktif"
                  : status ===
                      "nonaktif"
                    ? "Nonaktif"
                    : "Draft"
              }
            />
          )}
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="
              text-[11px]
              font-semibold
              text-[var(--brand-primary)]
              transition-colors
              hover:underline
            "
          >
            Reset filter
          </button>
        )}
      </div>
    </GlassCard>
  );
}