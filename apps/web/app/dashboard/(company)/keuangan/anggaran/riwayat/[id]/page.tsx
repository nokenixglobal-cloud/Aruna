//====================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\riwayat\[id]\page.tsx
//====================================================================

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
  Layers3,
  ListChecks,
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
import BudgetGroup, {
  BudgetGroupData,
} from "../../components/BudgetGroup";

/* =====================================================
   TYPES
===================================================== */

type BudgetStatusValue =
  | "prepared"
  | "draft"
  | "active"
  | "closed"
  | "revised";

type BudgetItem = {
  id: string;

  expense_category_id?: string | null;
  expense_category_name?: string | null;
  expense_category_description?: string | null;

  expense_type_id?: string | null;
  expense_type_name?: string | null;
  expense_type_description?: string | null;

  budget_amount?: number | null;
  realization_total?: number | null;

  note?: string | null;
};

type BudgetAllocation = {
  id: string;
  name: string;
  company_unit_uuid?: string | null;
  items?: BudgetItem[];
};

type BudgetDetail = {
  id: string;
  name?: string | null;

  period_month?: number | null;
  period_year?: number | null;

  status?: BudgetStatusValue;

  allocations?: BudgetAllocation[];

  items?: BudgetItem[];
};

/* =====================================================
   HELPERS
===================================================== */

const formatRupiah = (
  value: number,
) =>
  `Rp ${(Number(value) || 0).toLocaleString(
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
  ).toLocaleString("id-ID", {
    month: "long",
    year: "numeric",
  });
};

/* =====================================================
   PAGE
===================================================== */

export default function RiwayatAnggaranDetailPage() {
  const router = useRouter();

  const params =
    useParams<{ id: string }>();

  const budgetId = params.id;

  const [budget, setBudget] =
    useState<BudgetDetail | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(false);

  const [openGroups, setOpenGroups] =
    useState<Record<string, boolean>>(
      {},
    );

  /* ===================================================
     LOAD DETAIL
  =================================================== */

  useEffect(() => {
    if (!budgetId) {
      return;
    }

    let mounted = true;

    const loadBudget = async () => {
      setLoading(true);
      setError(false);

      try {
        const response =
          await axios.get(
            `/company/accounting/budgets/${budgetId}`,
          );

        if (!mounted) {
          return;
        }

        const data =
          response.data?.budget ??
          response.data?.data ??
          response.data;

        setBudget(
          data &&
            typeof data === "object"
            ? data
            : null,
        );
      } catch (requestError) {
        console.error(
          "LOAD RIWAYAT BUDGET DETAIL ERROR",
          requestError,
        );

        if (mounted) {
          setBudget(null);
          setError(true);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadBudget();

    return () => {
      mounted = false;
    };
  }, [budgetId]);

  /* ===================================================
     NORMALIZE ALLOCATIONS
  =================================================== */

  const allocations =
    useMemo<BudgetAllocation[]>(() => {
      if (!budget) {
        return [];
      }

      if (
        Array.isArray(
          budget.allocations,
        )
      ) {
        return budget.allocations;
      }

      if (
        Array.isArray(budget.items) &&
        budget.items.length > 0
      ) {
        return [
          {
            id: "default",
            name: "Alokasi Utama",
            items: budget.items,
          },
        ];
      }

      return [];
    }, [budget]);

  /* ===================================================
     BUILD GROUPS
  =================================================== */

  const groups =
    useMemo<BudgetGroupData[]>(() => {
      const result: BudgetGroupData[] =
        [];

      allocations.forEach(
        (allocation) => {
          const categoryMap =
            new Map<
              string,
              BudgetGroupData
            >();

          (
            allocation.items ?? []
          ).forEach((item) => {
            const categoryId =
              item.expense_category_id ??
              "uncategorized";

            const existing =
              categoryMap.get(
                categoryId,
              );

            const normalizedItem = {
              id: item.id,

              expense_type_id:
                item.expense_type_id ??
                null,

              expense_type_name:
                item.expense_type_name ??
                null,

              expense_type_description:
                item.expense_type_description ??
                null,

              budget_amount:
                Number(
                  item.budget_amount ??
                    0,
                ),

              realization_total:
                Number(
                  item.realization_total ??
                    0,
                ),
            };

            if (existing) {
              existing.items.push(
                normalizedItem,
              );

              return;
            }

            categoryMap.set(
              categoryId,
              {
                id: `${allocation.id}-${categoryId}`,

                name:
                  item.expense_category_name ??
                  "Kategori Pengeluaran",

                description:
                  item.expense_category_description ??
                  null,

                status:
                  undefined,

                items: [
                  normalizedItem,
                ],
              },
            );
          });

          categoryMap.forEach(
            (group) => {
              result.push({
                ...group,

                name:
                  allocations.length > 1
                    ? `${allocation.name} — ${group.name}`
                    : group.name,
              });
            },
          );
        },
      );

      return result;
    }, [allocations]);

  /* ===================================================
     TOTALS
  =================================================== */

  const totalBudget =
    useMemo(
      () =>
        allocations.reduce(
          (total, allocation) =>
            total +
            (
              allocation.items ?? []
            ).reduce(
              (subtotal, item) =>
                subtotal +
                Number(
                  item.budget_amount ??
                    0,
                ),
              0,
            ),
          0,
        ),
      [allocations],
    );

  const totalRealization =
    useMemo(
      () =>
        allocations.reduce(
          (total, allocation) =>
            total +
            (
              allocation.items ?? []
            ).reduce(
              (subtotal, item) =>
                subtotal +
                Number(
                  item.realization_total ??
                    0,
                ),
              0,
            ),
          0,
        ),
      [allocations],
    );

  const remaining =
    totalBudget -
    totalRealization;

  const realizationPercentage =
    totalBudget > 0
      ? (totalRealization /
          totalBudget) *
        100
      : 0;

  const totalItems =
    useMemo(
      () =>
        allocations.reduce(
          (total, allocation) =>
            total +
            (allocation.items
              ?.length ?? 0),
          0,
        ),
      [allocations],
    );

  const periodLabel =
    getPeriodLabel(
      budget?.period_month,
      budget?.period_year,
    );

  /* ===================================================
     TOGGLE
  =================================================== */

  const toggleGroup = (
    groupId: string,
  ) => {
    setOpenGroups(
      (previous) => ({
        ...previous,
        [groupId]:
          !previous[groupId],
      }),
    );
  };

  /* ===================================================
     OPEN ALL
  =================================================== */

  const openAllGroups = () => {
    const next: Record<
      string,
      boolean
    > = {};

    groups.forEach((group) => {
      next[group.id] = true;
    });

    setOpenGroups(next);
  };

  /* ===================================================
     CLOSE ALL
  =================================================== */

  const closeAllGroups = () => {
    setOpenGroups({});
  };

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
          budget?.name ??
          "Detail Riwayat Anggaran"
        }
        subtitle="Detail anggaran berdasarkan periode yang dipilih."
        icon={
          <HistoryIcon />
        }
        className="mt-6"
        backButton={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

      {/* =================================================
          LOADING
      ================================================= */}

      {loading && (
        <GlassCard>
          <div
            className="
              flex
              min-h-[260px]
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
                Memuat detail anggaran...
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* =================================================
          ERROR
      ================================================= */}

      {!loading && error && (
        <GlassCard>
          <div
            className="
              flex
              min-h-[260px]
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
                Detail anggaran tidak
                ditemukan
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Data anggaran pada periode
                ini tidak dapat dimuat.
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
          DETAIL
      ================================================= */}

      {!loading &&
        !error &&
        budget && (
          <>
            {/* =================================================
                PERIOD OVERVIEW
            ================================================= */}

            <GlassCard>
              <div
                className="
                  flex
                  flex-col
                  gap-5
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
                    {budget.status && (
                      <BudgetStatus
                        status={
                          budget.status ===
                          "revised"
                            ? "closed"
                            : budget.status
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

                  <h2
                    className="
                      mt-3
                      truncate
                      text-lg
                      font-bold
                      text-[var(--fg)]
                      sm:text-xl
                    "
                  >
                    {budget.name ??
                      "Anggaran"}
                  </h2>

                  <p
                    className="
                      mt-1
                      text-xs
                      text-[var(--text-soft)]
                    "
                  >
                    Rincian anggaran dan
                    realisasi untuk periode{" "}
                    <span className="font-semibold text-[var(--fg)]">
                      {periodLabel}
                    </span>
                  </p>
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
                    Total Anggaran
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
                      totalBudget,
                    )}
                  </p>
                </div>
              </div>
            </GlassCard>

            {/* =================================================
                SUMMARY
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
                title="Total Anggaran"
                value={formatRupiah(
                  totalBudget,
                )}
                icon={Wallet}
                accent="blue"
              />

              <SummaryCard
                title="Realisasi"
                value={formatRupiah(
                  totalRealization,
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
                PROGRESS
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
                        h-8
                        w-8
                        items-center
                        justify-center
                        rounded-xl
                        bg-[var(--brand-primary-soft)]
                        text-[var(--primary)]
                      "
                    >
                      <PieChart
                        size={15}
                      />
                    </div>

                    <p
                      className="
                        text-xs
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      Realisasi Anggaran
                    </p>
                  </div>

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
                    % dari total anggaran
                    telah terealisasi.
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
                    totalRealization,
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
                    width: `${Math.min(
                      Math.max(
                        realizationPercentage,
                        0,
                      ),
                      100,
                    )}%`,
                    background:
                      "linear-gradient(90deg, var(--primary), var(--secondary))",
                  }}
                />
              </div>
            </GlassCard>

            {/* =================================================
                MINI STATS
            ================================================= */}

            <div
              className="
                grid
                grid-cols-2
                gap-3
                sm:grid-cols-3
              "
            >
              <MiniStat
                icon={Layers3}
                label="Alokasi"
                value={
                  allocations.length
                }
              />

              <MiniStat
                icon={ListChecks}
                label="Kategori"
                value={groups.length}
              />

              <MiniStat
                icon={Wallet}
                label="Jenis Pengeluaran"
                value={totalItems}
              />
            </div>

            {/* =================================================
                DETAIL HEADER
            ================================================= */}

            {groups.length > 0 && (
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
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-[0.14em]
                      text-[var(--text-soft)]
                    "
                  >
                    Rincian Anggaran
                  </p>

                  <h2
                    className="
                      mt-1
                      text-base
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    Kategori & Jenis
                    Pengeluaran
                  </h2>
                </div>

                <div
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >
                  <ActionButton
                    variant="outline"
                    onClick={
                      openAllGroups
                    }
                  >
                    Buka Semua
                  </ActionButton>

                  <ActionButton
                    variant="outline"
                    onClick={
                      closeAllGroups
                    }
                  >
                    Tutup Semua
                  </ActionButton>
                </div>
              </div>
            )}

            {/* =================================================
                GROUPS
            ================================================= */}

            {groups.length === 0 ? (
              <EmptyState
                title="Belum ada rincian anggaran"
                description="Belum terdapat kategori atau jenis pengeluaran pada periode anggaran ini."
              />
            ) : (
              <div className="space-y-4">
								{groups.map(
									(group, index) => (
										<BudgetGroup
											key={group.id}
											group={group}
											index={index}
											open={
												openGroups[
													group.id
												] ?? false
											}
											onToggle={() =>
												toggleGroup(
													group.id,
												)
											}
											onItemDetail={(itemId) =>
												router.push(
													`/dashboard/keuangan/anggaran/${itemId}`,
												)
											}
										/>
									),
								)}
              </div>
            )}

            {/* =================================================
                FOOTER
            ================================================= */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-4
                py-4
                sm:px-5
              "
            >
              <div
                className="
                  flex
                  flex-col
                  gap-1
                  sm:flex-row
                  sm:items-center
                  sm:justify-between
                "
              >
                <div>
                  <p
                    className="
                      text-[10px]
                      font-semibold
                      text-[var(--text-soft)]
                    "
                  >
                    Ringkasan Periode
                  </p>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      font-medium
                      text-[var(--fg)]
                    "
                  >
                    {periodLabel} ·{" "}
                    {totalItems} jenis
                    pengeluaran
                  </p>
                </div>

                <p
                  className="
                    text-sm
                    font-bold
                    text-[var(--primary)]
                  "
                >
                  {formatRupiah(
                    totalBudget,
                  )}
                </p>
              </div>
            </div>
          </>
        )}
    </div>
  );
}

/* =====================================================
   ICON
===================================================== */

function HistoryIcon() {
  return (
    <div
      className="
        flex
        items-center
        justify-center
      "
    >
      <CalendarDays size={23} />
    </div>
  );
}

/* =====================================================
   MINI STAT
===================================================== */

interface MiniStatProps {
  icon: React.ElementType;
  label: string;
  value: number;
}

function MiniStat({
  icon: Icon,
  label,
  value,
}: MiniStatProps) {
  return (
    <div
      className="
        flex
        items-center
        gap-3
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-3
        py-3
        sm:px-4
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
          rounded-xl
          bg-[var(--brand-primary-soft)]
          text-[var(--primary)]
        "
      >
        <Icon size={15} />
      </div>

      <div className="min-w-0">
        <p
          className="
            truncate
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          {label}
        </p>

        <p
          className="
            text-sm
            font-bold
            text-[var(--fg)]
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}
