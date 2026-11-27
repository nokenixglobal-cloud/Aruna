//=============================================
// apps\web\shared\unit-features\transactions\components\TransactionList.tsx
//=============================================

"use client";

import * as React from "react";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ReceiptText,
  RefreshCw,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";

import TransactionRow from "./TransactionRow";

import type {
  Transaction,
} from "../types/Transactions.types";

//======================================================
// PROPS
//======================================================

type Props = {
  transactions: Transaction[];

  loading?: boolean;

  error?: string | null;

  onSelect: (
    transaction: Transaction,
  ) => void;

  onRetry?: () => void;
};

//======================================================
// CONSTANTS
//======================================================

const PAGE_SIZE = 20;

//======================================================
// COMPONENT
//======================================================

export default function TransactionList({
  transactions,
  loading = false,
  error,
  onSelect,
  onRetry,
}: Props) {
  //====================================================
  // PAGINATION
  //====================================================

  const [currentPage, setCurrentPage] =
    React.useState(1);

  const totalPages = Math.max(
    1,
    Math.ceil(
      transactions.length /
        PAGE_SIZE,
    ),
  );

  React.useEffect(() => {
    setCurrentPage((page) =>
      Math.min(page, totalPages),
    );
  }, [totalPages]);

  const pageStart =
    (currentPage - 1) *
    PAGE_SIZE;

  const pageEnd =
    pageStart + PAGE_SIZE;

  const paginatedTransactions =
    transactions.slice(
      pageStart,
      pageEnd,
    );

  const firstItem =
    transactions.length === 0
      ? 0
      : pageStart + 1;

  const lastItem = Math.min(
    pageEnd,
    transactions.length,
  );

  //====================================================
  // PAGE NAVIGATION
  //====================================================

  const goToPage = (
    page: number,
  ) => {
    const nextPage = Math.min(
      Math.max(page, 1),
      totalPages,
    );

    setCurrentPage(nextPage);
  };

  //====================================================
  // PAGE NUMBERS
  //====================================================

  const pageNumbers =
    React.useMemo(() => {
      if (totalPages <= 5) {
        return Array.from(
          {
            length: totalPages,
          },
          (_, index) =>
            index + 1,
        );
      }

      if (currentPage <= 3) {
        return [
          1,
          2,
          3,
          4,
          null,
          totalPages,
        ];
      }

      if (
        currentPage >=
        totalPages - 2
      ) {
        return [
          1,
          null,
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages,
        ];
      }

      return [
        1,
        null,
        currentPage - 1,
        currentPage,
        currentPage + 1,
        null,
        totalPages,
      ];
    }, [
      currentPage,
      totalPages,
    ]);

  //====================================================
  // LOADING
  //====================================================

  if (loading) {
    return (
      <GlassCard
        mode="soft"
        className="
          min-h-[360px]
          overflow-hidden
        "
      >
        <div
          className="
            flex
            min-h-[330px]
            flex-col
            items-center
            justify-center
            gap-3
          "
        >
          <div
            className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <RefreshCw
              size={22}
              className="animate-spin"
            />
          </div>

          <p
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Memuat transaksi...
          </p>

          <p
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            Mohon tunggu sebentar.
          </p>
        </div>
      </GlassCard>
    );
  }

  //====================================================
  // ERROR
  //====================================================

  if (error) {
    return (
      <GlassCard
        mode="soft"
        className="min-h-[360px]"
      >
        <div
          className="
            flex
            min-h-[330px]
            flex-col
            items-center
            justify-center
            gap-4
            px-6
            text-center
          "
        >
          <div
            className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl
              bg-[var(--danger-soft)]
              text-[var(--danger)]
            "
          >
            <AlertCircle size={22} />
          </div>

          <div>
            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Gagal memuat transaksi
            </p>

            <p
              className="
                mt-1
                max-w-md
                text-xs
                text-[var(--text-soft)]
              "
            >
              {error}
            </p>
          </div>

          {onRetry && (
            <ActionButton
              type="button"
              variant="outline"
              icon={
                <RefreshCw size={15} />
              }
              onClick={onRetry}
            >
              Coba Lagi
            </ActionButton>
          )}
        </div>
      </GlassCard>
    );
  }

  //====================================================
  // EMPTY
  //====================================================

  if (!transactions.length) {
    return (
      <GlassCard
        mode="soft"
        className="min-h-[360px]"
      >
        <EmptyState
          icon={<ReceiptText />}
          title="Belum Ada Transaksi"
          description="Belum ada transaksi yang sesuai dengan filter yang dipilih."
        />
      </GlassCard>
    );
  }

  //====================================================
  // TABLE
  //====================================================

  return (
    <GlassCard
      mode="soft"
      className="
        overflow-hidden
        p-0
      "
    >
      {/* =================================================
          TABLE TOP BAR
      ================================================= */}

      <div
        className="
          flex
          min-h-[68px]
          items-center
          justify-between
          gap-4
          border-b
          border-[var(--border-soft)]
          px-5
          sm:px-6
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
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <ReceiptText size={17} />
          </div>

          <div className="min-w-0">
            <h3
              className="
                truncate
                text-sm
                font-bold
                tracking-tight
                text-[var(--fg)]
              "
            >
              Daftar Transaksi
            </h3>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              {transactions.length.toLocaleString(
                "id-ID",
              )}{" "}
              transaksi ditemukan
            </p>
          </div>
        </div>

        {/* RANGE */}

        <div
          className="
            hidden
            shrink-0
            text-right
            sm:block
          "
        >
          <p
            className="
              text-xs
              font-semibold
              tabular-nums
              text-[var(--fg)]
            "
          >
            {firstItem}–{lastItem}
          </p>

          <p
            className="
              mt-0.5
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            dari{" "}
            {transactions.length.toLocaleString(
              "id-ID",
            )}
          </p>
        </div>
      </div>

      {/* =================================================
          TABLE
      ================================================= */}

      <div
        className="
          w-full
          overflow-x-auto
          overscroll-x-contain
        "
      >
        <table
          className="
            w-full
            min-w-[980px]
            text-sm
          "
        >
          {/* =================================================
              TABLE HEADER
          ================================================= */}

          <thead
            className="
              border-b
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              text-left
            "
          >
            <tr>
              <th
                className="
                  whitespace-nowrap
                  px-3
                  py-3
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Transaksi
              </th>

              <th
                className="
                  whitespace-nowrap
                  px-3
                  py-3
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Customer
              </th>

              <th
                className="
                  whitespace-nowrap
                  px-3
                  py-3
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Pembayaran
              </th>

              <th
                className="
                  whitespace-nowrap
                  px-3
                  py-3
                  text-right
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Total
              </th>

              <th
                className="
                  whitespace-nowrap
                  px-3
                  py-3
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Status
              </th>
            </tr>
          </thead>

          {/* =================================================
              TABLE BODY
          ================================================= */}

          <tbody>
            {paginatedTransactions.map(
              (transaction) => (
                <TransactionRow
                  key={transaction.id}
                  transaction={transaction}
                  onClick={() =>
                    onSelect(
                      transaction,
                    )
                  }
                />
              ),
            )}
          </tbody>
        </table>
      </div>

      {/* =================================================
          PAGINATION
      ================================================= */}

      {totalPages > 1 && (
        <div
          className="
            flex
            flex-col
            gap-3
            border-t
            border-[var(--border-soft)]
            px-5
            py-3.5
            sm:flex-row
            sm:items-center
            sm:justify-between
            sm:px-6
          "
        >
          {/* RANGE */}

          <p
            className="
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            Menampilkan{" "}
            <span
              className="
                font-semibold
                text-[var(--fg)]
              "
            >
              {firstItem}–{lastItem}
            </span>{" "}
            dari{" "}
            <span
              className="
                font-semibold
                text-[var(--fg)]
              "
            >
              {transactions.length.toLocaleString(
                "id-ID",
              )}
            </span>{" "}
            transaksi
          </p>

          {/* CONTROLS */}

          <div
            className="
              flex
              items-center
              gap-1
            "
          >
            {/* PREVIOUS */}

            <button
              type="button"
              aria-label="Halaman sebelumnya"
              disabled={
                currentPage === 1
              }
              onClick={() =>
                goToPage(
                  currentPage - 1,
                )
              }
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-lg
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                text-[var(--text-soft)]
                transition-all
                duration-200
                hover:border-[var(--brand-primary-soft)]
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--brand-primary)]
                disabled:pointer-events-none
                disabled:opacity-35
              "
            >
              <ChevronLeft size={15} />
            </button>

            {/* PAGE NUMBERS */}

            {pageNumbers.map(
              (page, index) =>
                page === null ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="
                      flex
                      h-8
                      w-7
                      items-center
                      justify-center
                      text-xs
                      text-[var(--text-soft)]
                    "
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() =>
                      goToPage(page)
                    }
                    aria-current={
                      currentPage ===
                      page
                        ? "page"
                        : undefined
                    }
                    className={[
                      `
                        flex
                        h-8
                        min-w-8
                        items-center
                        justify-center
                        rounded-lg
                        px-2
                        text-xs
                        font-semibold
                        transition-all
                        duration-200
                      `,
                      currentPage ===
                      page
                        ? `
                          bg-[var(--brand-primary)]
                          text-[var(--primary-foreground)]
                          shadow-sm
                        `
                        : `
                          border
                          border-transparent
                          text-[var(--text-soft)]
                          hover:border-[var(--border-soft)]
                          hover:bg-[var(--surface-soft)]
                          hover:text-[var(--fg)]
                        `,
                    ].join(" ")}
                  >
                    {page}
                  </button>
                ),
            )}

            {/* NEXT */}

            <button
              type="button"
              aria-label="Halaman berikutnya"
              disabled={
                currentPage ===
                totalPages
              }
              onClick={() =>
                goToPage(
                  currentPage + 1,
                )
              }
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-lg
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                text-[var(--text-soft)]
                transition-all
                duration-200
                hover:border-[var(--brand-primary-soft)]
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--brand-primary)]
                disabled:pointer-events-none
                disabled:opacity-35
              "
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}