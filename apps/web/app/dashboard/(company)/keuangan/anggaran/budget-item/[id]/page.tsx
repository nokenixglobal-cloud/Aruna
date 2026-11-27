//=============================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\budget-item\[id]\page.tsx
//=============================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  CalendarDays,
  Wallet,
  PieChart,
  AlertTriangle,
  FileText,
} from "lucide-react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";

import BudgetStatus from "../../components/BudgetStatus";

/* =====================================================
   TYPES
===================================================== */

type BudgetStatusValue =
  | "prepared"
  | "draft"
  | "active"
  | "closed";

type BudgetItemDetail = {
  id: string;

  budget_id?: string | null;

  allocation_id?: string | null;
  allocation_name?: string | null;
  company_unit_uuid?: string | null;

  budget_name?: string | null;

  period_year?: number | null;
  period_month?: number | null;

  budget_status?: BudgetStatusValue | null;

  expense_category_id?: string | null;
  expense_category_name?: string | null;
  expense_category_description?: string | null;

  expense_type_id?: string | null;
  expense_type_name?: string | null;
  expense_type_description?: string | null;

  budget_amount?: number | null;
  realization_total?: number | null;
  remaining?: number | null;

  note?: string | null;
};

/* =====================================================
   HELPERS
===================================================== */

const formatRupiah = (
  value: number,
) =>
  `Rp ${Number(value || 0).toLocaleString(
    "id-ID",
  )}`;

const getPeriodLabel = (
  month?: number | null,
  year?: number | null,
) => {
  if (!month || !year) {
    return "-";
  }

  return new Date(
    year,
    month - 1,
  ).toLocaleString(
    "id-ID",
    {
      month: "long",
      year: "numeric",
    },
  );
};

/* =====================================================
   PAGE
===================================================== */

export default function DetailBudgetItemPage() {
  const router = useRouter();

  const params =
    useParams<{ id: string }>();

  const itemId = params.id;

  const [item, setItem] =
    useState<BudgetItemDetail | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(false);

  /* ===================================================
     LOAD ITEM
  =================================================== */

  useEffect(() => {
    if (!itemId) {
      return;
    }

    let mounted = true;

    const loadItem = async () => {
      setLoading(true);
      setError(false);

      try {
        const response =
          await axios.get(
            `/company/accounting/budget-items/${itemId}`,
          );

        if (!mounted) {
          return;
        }

        const data =
          response.data?.data ??
          response.data?.item ??
          response.data;

        setItem(
          data &&
            typeof data === "object"
            ? data
            : null,
        );
      } catch (requestError) {
        console.error(
          "LOAD BUDGET ITEM DETAIL ERROR",
          requestError,
        );

        if (mounted) {
          setItem(null);
          setError(true);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadItem();

    return () => {
      mounted = false;
    };
  }, [itemId]);

  /* ===================================================
     FINANCIAL VALUES
  =================================================== */

  const budgetAmount =
    Number(
      item?.budget_amount ?? 0,
    );

  const realization =
    Number(
      item?.realization_total ?? 0,
    );

  const remaining =
    Number(
      item?.remaining ??
        budgetAmount -
          realization,
    );

  const realizationPercentage =
    useMemo(() => {
      if (budgetAmount <= 0) {
        return 0;
      }

      return Math.min(
        Math.max(
          (realization /
            budgetAmount) *
            100,
          0,
        ),
        100,
      );
    }, [
      budgetAmount,
      realization,
    ]);

  const periodLabel =
    getPeriodLabel(
      item?.period_month,
      item?.period_year,
    );

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <PageHeader
        title={
          item?.expense_type_name ??
          "Detail Jenis Pengeluaran"
        }
        subtitle={
          item?.expense_type_description ??
          "Detail rencana, realisasi, dan sisa anggaran."
        }
        icon={
          <Wallet size={23} />
        }
        className="mt-6"
        backButton={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

            {/* =================================================
                FINANCIAL SUMMARY
            ================================================= */}

            <div
              className="
                grid
                grid-cols-1
                gap-4
                md:grid-cols-3
              "
            >
              <SummaryCard
                title="Rencana Anggaran"
                value={formatRupiah(
                  budgetAmount,
                )}
                icon={Wallet}
                accent="blue"
              />

              <SummaryCard
                title="Realisasi"
                value={formatRupiah(
                  realization,
                )}
                icon={PieChart}
                accent="emerald"
              />

              <SummaryCard
                title={
                  remaining >= 0
                    ? "Sisa Anggaran"
                    : "Over Budget"
                }
                value={formatRupiah(
                  Math.abs(
                    remaining,
                  ),
                )}
                icon={AlertTriangle}
                accent={
                  remaining >= 0
                    ? "amber"
                    : "red"
                }
              />
            </div>

            {/* =================================================
                REALIZATION PROGRESS
            ================================================= */}

            <GlassCard>
              <div
                className="
                  flex
                  flex-col
                  gap-3
                  sm:flex-row
                  sm:items-center
                  sm:justify-between
                "
              >
                <div>
                  <p
                    className="
                      text-xs
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    Realisasi Anggaran
                  </p>

                  <p
                    className="
                      mt-1
                      text-[10px]
                      text-[var(--text-soft)]
                    "
                  >
                    {realizationPercentage.toFixed(
                      1,
                    )}
                    % dari rencana telah
                    terealisasi.
                  </p>
                </div>

                <span
                  className="
                    shrink-0
                    rounded-full
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    px-3
                    py-1.5
                    text-[10px]
                    font-semibold
                    text-[var(--primary)]
                  "
                >
                  {formatRupiah(
                    realization,
                  )}
                </span>
              </div>

              <div
                className="
                  mt-4
                  h-2
                  overflow-hidden
                  rounded-full
                  bg-[var(--surface-soft)]
                "
              >
                <div
                  className="
                    h-full
                    rounded-full
                    transition-all
                    duration-500
                  "
                  style={{
                    width: `${realizationPercentage}%`,
                    background:
                      "linear-gradient(90deg, var(--primary), var(--secondary))",
                  }}
                />
              </div>
            </GlassCard>

      {/* =================================================
          LOADING
      ================================================= */}

      {loading && (
        <GlassCard>
          <div
            className="
              flex
              min-h-[220px]
              items-center
              justify-center
            "
          >
            <div className="text-center">
              <span
                className="
                  mx-auto
                  block
                  h-8
                  w-8
                  animate-spin
                  rounded-full
                  border-2
                  border-[var(--border-soft)]
                  border-t-[var(--primary)]
                "
              />

              <p
                className="
                  mt-3
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                Memuat detail jenis
                pengeluaran...
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* =================================================
          ERROR
      ================================================= */}

      {!loading &&
        error && (
          <GlassCard>
            <div
              className="
                flex
                min-h-[220px]
                items-center
                justify-center
              "
            >
              <div className="text-center">
                <div
                  className="
                    mx-auto
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-2xl
                    bg-[var(--danger)]/10
                    text-[var(--danger)]
                  "
                >
                  <AlertTriangle
                    size={21}
                  />
                </div>

                <p
                  className="
                    mt-4
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Gagal memuat detail
                </p>

                <p
                  className="
                    mt-1
                    text-xs
                    text-[var(--text-soft)]
                  "
                >
                  Data jenis pengeluaran
                  tidak dapat dimuat.
                </p>

                <div className="mt-4">
                  <ActionButton
                    variant="secondary"
                    onClick={() =>
                      window.location.reload()
                    }
                  >
                    Coba Lagi
                  </ActionButton>
                </div>
              </div>
            </div>
          </GlassCard>
        )}

      {/* =================================================
          NOT FOUND
      ================================================= */}

      {!loading &&
        !error &&
        !item && (
          <EmptyState
            title="Item anggaran tidak ditemukan"
            description="
              Jenis pengeluaran yang dipilih
              tidak ditemukan atau sudah tidak tersedia.
            "
          />
        )}

      {/* =================================================
          DETAIL
      ================================================= */}

      {!loading &&
        !error &&
        item && (
          <>
            {/* =================================================
                BUDGET CONTEXT
            ================================================= */}

            <GlassCard>
              <div
                className="
                  flex
                  flex-col
                  gap-4
                  lg:flex-row
                  lg:items-center
                  lg:justify-between
                "
              >
                <div className="min-w-0">
                  <div
                    className="
                      flex
                      flex-wrap
                      items-center
                      gap-2
                    "
                  >
                    {item.budget_status && (
                      <BudgetStatus
                        status={
                          item.budget_status
                        }
                      />
                    )}

                    <span
                      className="
                        inline-flex
                        items-center
                        gap-1.5
                        rounded-full
                        border
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                        px-2.5
                        py-1
                        text-[10px]
                        font-semibold
                        text-[var(--text-soft)]
                      "
                    >
                      <CalendarDays
                        size={12}
                      />

                      {periodLabel}
                    </span>
                  </div>

                  <p
                    className="
                      mt-3
                      text-[9px]
                      font-semibold
                      uppercase
                      tracking-[0.12em]
                      text-[var(--text-soft)]
                    "
                  >
                    Anggaran
                  </p>

                  <h2
                    className="
                      mt-1
                      text-lg
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    {item.budget_name ??
                      "Anggaran"}
                  </h2>

                  {item.allocation_name && (
                    <p
                      className="
                        mt-1
                        text-xs
                        text-[var(--text-soft)]
                      "
                    >
                      Alokasi:{" "}
                      {item.allocation_name}
                    </p>
                  )}
                </div>

                <div
                  className="
                    shrink-0
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    px-5
                    py-4
                    lg:min-w-[230px]
                    lg:text-right
                  "
                >
                  <p
                    className="
                      text-[9px]
                      font-semibold
                      uppercase
                      tracking-[0.12em]
                      text-[var(--text-soft)]
                    "
                  >
                    Rencana Anggaran
                  </p>

                  <p
                    className="
                      mt-1
                      text-lg
                      font-bold
                      text-[var(--primary)]
                    "
                  >
                    {formatRupiah(
                      budgetAmount,
                    )}
                  </p>
                </div>
              </div>
            </GlassCard>

            {/* =================================================
                CATEGORY & TYPE
            ================================================= */}

            <GlassCard>
              <div
                className="
                  grid
                  grid-cols-1
                  gap-5
                  md:grid-cols-2
                "
              >
                {/* CATEGORY */}

                <div>
                  <p
                    className="
                      text-[9px]
                      font-semibold
                      uppercase
                      tracking-[0.1em]
                      text-[var(--text-soft)]
                    "
                  >
                    Kategori Pengeluaran
                  </p>

                  <p
                    className="
                      mt-1
                      text-sm
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    {item.expense_category_name ??
                      "-"}
                  </p>

                  {item.expense_category_description && (
                    <p
                      className="
                        mt-1
                        text-xs
                        leading-5
                        text-[var(--text-soft)]
                      "
                    >
                      {
                        item.expense_category_description
                      }
                    </p>
                  )}
                </div>

                {/* TYPE */}

                <div>
                  <p
                    className="
                      text-[9px]
                      font-semibold
                      uppercase
                      tracking-[0.1em]
                      text-[var(--text-soft)]
                    "
                  >
                    Jenis Pengeluaran
                  </p>

                  <p
                    className="
                      mt-1
                      text-sm
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    {item.expense_type_name ??
                      "-"}
                  </p>

                  {item.expense_type_description && (
                    <p
                      className="
                        mt-1
                        text-xs
                        leading-5
                        text-[var(--text-soft)]
                      "
                    >
                      {
                        item.expense_type_description
                      }
                    </p>
                  )}
                </div>
              </div>
            </GlassCard>

            {/* =================================================
                NOTE
            ================================================= */}

            {item.note && (
              <GlassCard>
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
                      bg-[var(--brand-primary-soft)]
                      text-[var(--primary)]
                    "
                  >
                    <FileText
                      size={16}
                    />
                  </div>

                  <div className="min-w-0">
                    <p
                      className="
                        text-xs
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      Catatan
                    </p>

                    <p
                      className="
                        mt-1
                        text-xs
                        leading-6
                        text-[var(--text-soft)]
                      "
                    >
                      {item.note}
                    </p>
                  </div>
                </div>
              </GlassCard>
            )}
          </>
        )}
    </div>
  );
}
