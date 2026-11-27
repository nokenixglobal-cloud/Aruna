//=============================================
// apps\web\shared\unit-features\transactions\components\TransactionFilter.tsx
//=============================================

"use client";

import {
  Filter,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";

import type {
  TransactionFilter as TransactionFilterType,
} from "../types/Transactions.types";

import {
  TRANSACTION_STATUS_OPTIONS,
} from "../constants/transaction-status";

//======================================================
// PROPS
//======================================================

type Props = {
  filter: TransactionFilterType;

  onChange: (
    filter: TransactionFilterType,
  ) => void;
};

//======================================================
// COMPONENT
//======================================================

export default function TransactionFilter({
  filter,
  onChange,
}: Props) {
  const activeCount = [
    filter.status &&
      filter.status !== "all",
    filter.paymentMethod &&
      filter.paymentMethod !== "all",
    filter.startDate,
    filter.endDate,
  ].filter(Boolean).length;

  return (
    <GlassCard
      mode="soft"
      className="space-y-4"
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          items-center
          justify-between
          gap-3
        "
      >
        <div
          className="
            flex
            items-center
            gap-2
          "
        >
          <div
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <Filter size={17} />
          </div>

          <div>
            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Filter Transaksi
            </p>

            <p
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Sesuaikan data yang ingin
              ditampilkan.
            </p>
          </div>
        </div>

        {activeCount > 0 && (
          <StatusPill
            label={`${activeCount} filter aktif`}
            color="blue"
            size="sm"
            variant="soft"
          />
        )}
      </div>

      {/* =================================================
          STATUS
      ================================================= */}

      <SegmentedControl
        options={
          TRANSACTION_STATUS_OPTIONS.map(
            (option) => ({
              value:
                option.value as string,
              label:
                option.label,
            }),
          )
        }
        value={
          filter.status ?? "all"
        }
        onChange={(value) =>
          onChange({
            ...filter,
            status:
              value as TransactionFilterType["status"],
          })
        }
      />
    </GlassCard>
  );
}