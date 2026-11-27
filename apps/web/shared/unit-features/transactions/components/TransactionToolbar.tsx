//=============================================
// apps\web\shared\unit-features\transactions\components\TransactionToolbar.tsx
//=============================================

"use client";

import {
  CalendarDays,
  Filter,
  RotateCcw,
} from "lucide-react";

import SearchInput from "@/components/ui/forms/SearchInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  TransactionFilter,
} from "../types/Transactions.types";

import {
  TRANSACTION_STATUS_OPTIONS,
} from "../constants/transaction-status";

//======================================================
// PROPS
//======================================================

type Props = {
  filter: TransactionFilter;

  onFilterChange: (
    filter: TransactionFilter,
  ) => void;
};

//======================================================
// PAYMENT METHOD OPTIONS
//======================================================

const PAYMENT_METHOD_OPTIONS = [
  {
    value: "all",
    label: "Semua",
  },
  {
    value: "CASH",
    label: "Tunai",
  },
  {
    value: "QRIS",
    label: "QRIS",
  },
  {
    value: "BANK_TRANSFER",
    label: "Transfer",
  },
];

//======================================================
// COMPONENT
//======================================================

export default function TransactionToolbar({
  filter,
  onFilterChange,
}: Props) {
  const update = (
    patch: Partial<TransactionFilter>,
  ) => {
    onFilterChange({
      ...filter,
      ...patch,
    });
  };

  const reset = () => {
    onFilterChange({
      search: "",
      status: "all",
      paymentMethod: "all",
      startDate: undefined,
      endDate: undefined,
    });
  };

  return (
    <div className="w-full space-y-4">

      {/* =================================================
          SEARCH
      ================================================= */}

      <SearchInput
        label="Cari Transaksi"
        placeholder="Cari nomor transaksi, invoice, atau customer..."
        value={filter.search ?? ""}
        onChange={(value) =>
          update({
            search: value,
          })
        }
      />

      {/* =================================================
          FILTER GRID
      ================================================= */}

      <div
        className="
          grid
          gap-4
          md:grid-cols-2
          xl:grid-cols-4
        "
      >

        {/* ---------------------------------------------
            STATUS
        --------------------------------------------- */}

        <SearchableSelect
          label="Status"
          icon={
            <Filter size={18} />
          }
          placeholder="Semua Status"
          searchPlaceholder="Cari status..."
          emptyMessage="Status tidak ditemukan"
          options={TRANSACTION_STATUS_OPTIONS.map(
            (option) => ({
              value: String(
                option.value,
              ),
              label: option.label,
            }),
          )}
          value={
            filter.status ?? "all"
          }
          onChange={(value) =>
            update({
              status:
                value as TransactionFilter["status"],
            })
          }
        />

        {/* ---------------------------------------------
            PAYMENT METHOD
        --------------------------------------------- */}

        <SearchableSelect
          label="Metode Pembayaran"
          placeholder="Semua Metode"
          searchPlaceholder="Cari metode pembayaran..."
          emptyMessage="Metode pembayaran tidak ditemukan"
          options={
            PAYMENT_METHOD_OPTIONS
          }
          value={
            filter.paymentMethod ??
            "all"
          }
          onChange={(value) =>
            update({
              paymentMethod:
                value as TransactionFilter["paymentMethod"],
            })
          }
        />

        {/* ---------------------------------------------
            START DATE
        --------------------------------------------- */}

        <DatePicker
          label="Tanggal Mulai"
          placeholder="Pilih tanggal mulai..."
          icon={
            <CalendarDays
              size={18}
            />
          }
          value={
            filter.startDate
          }
          onChange={(value) =>
            update({
              startDate: value,
            })
          }
        />

        {/* ---------------------------------------------
            END DATE
        --------------------------------------------- */}

        <DatePicker
          label="Tanggal Akhir"
          placeholder="Pilih tanggal akhir..."
          icon={
            <CalendarDays
              size={18}
            />
          }
          value={
            filter.endDate
          }
          minDate={
            filter.startDate
              ? new Date(
                  filter.startDate,
                )
              : undefined
          }
          onChange={(value) =>
            update({
              endDate: value,
            })
          }
        />
      </div>

      {/* =================================================
          ACTIONS
      ================================================= */}

      <div
        className="
          flex
          justify-end
        "
      >
        <ActionButton
          type="button"
          variant="ghost"
          onClick={reset}
          icon={
            <RotateCcw
              size={16}
            />
          }
        >
          Reset Filter
        </ActionButton>
      </div>
    </div>
  );
}
