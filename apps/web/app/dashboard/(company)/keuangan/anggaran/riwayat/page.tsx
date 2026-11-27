//====================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\riwayat\page.tsx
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
  CheckCircle2,
  Clock3,
  Eye,
  FileEdit,
  History,
  LockKeyhole,
} from "lucide-react";

import {
  useRouter,
} from "next/navigation";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

/* =====================================================
   TYPES
===================================================== */

type BudgetStatusValue =
  | "prepared"
  | "draft"
  | "active"
  | "closed"
  | "revised";

type Budget = {
  id: string;
  name?: string | null;

  period_month?: number | null;
  period_year?: number | null;

  status?: BudgetStatusValue;

  total_amount?: number | null;
  budget_amount?: number | null;
};

type AccountingPeriod = {
  id: string;
  year: number;
  month: number;
  label?: string | null;
  status?: string;
};

type BudgetHistoryItem = {
  id: string;

  name?: string | null;

  status?: BudgetStatusValue;

  period_month?: number | null;
  period_year?: number | null;

  version?: number;

  is_revision?: boolean;

  total_amount?: number | null;
  total_realization?: number | null;

  created_at?: string | null;
};

/* =====================================================
   HELPERS
===================================================== */

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const formatRupiah = (
  value: number,
) =>
  `Rp ${Number(
    value || 0,
  ).toLocaleString("id-ID")}`;

const getPeriodLabel = (
  month?: number | null,
  year?: number | null,
) => {
  if (!month || !year) {
    return "-";
  }

  return `${MONTHS[month - 1] ?? "-"} ${year}`;
};

const formatDate = (
  value?: string | null,
) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return "-";
  }

  return date.toLocaleDateString(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );
};

const getStatusConfig = (
  status?: BudgetStatusValue,
) => {
  switch (status) {
    case "active":
      return {
        label: "Aktif",
        icon: CheckCircle2,
        className:
          "border-[var(--success)]/20 bg-[var(--success)]/10 text-[var(--success)]",
      };

    case "draft":
      return {
        label: "Draft",
        icon: FileEdit,
        className:
          "border-[var(--warning)]/20 bg-[var(--warning)]/10 text-[var(--warning)]",
      };

    case "closed":
      return {
        label: "Ditutup",
        icon: LockKeyhole,
        className:
          "border-[var(--text-soft)]/20 bg-[var(--surface-soft)] text-[var(--text-soft)]",
      };

    case "revised":
      return {
        label: "Revisi",
        icon: History,
        className:
          "border-[var(--primary)]/20 bg-[var(--brand-primary-soft)] text-[var(--primary)]",
      };

    default:
      return {
        label: "Prepared",
        icon: Clock3,
        className:
          "border-[var(--warning)]/20 bg-[var(--warning)]/10 text-[var(--warning)]",
      };
  }
};

/* =====================================================
   STATUS BADGE
===================================================== */

function StatusBadge({
  status,
}: {
  status?: BudgetStatusValue;
}) {
  const config =
    getStatusConfig(status);

  const Icon = config.icon;

  return (
    <span
      className={`
        inline-flex
        items-center
        gap-1.5
        rounded-full
        border
        px-2.5
        py-1
        text-[9px]
        font-bold
        ${config.className}
      `}
    >
      <Icon size={11} />
      {config.label}
    </span>
  );
}

/* =====================================================
   PAGE
===================================================== */

export default function RiwayatAnggaranPage() {
  const router = useRouter();

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(false);

  const [periods, setPeriods] =
    useState<AccountingPeriod[]>([]);

  const [budgets, setBudgets] =
    useState<Budget[]>([]);

  const [history, setHistory] =
    useState<BudgetHistoryItem[]>([]);

  const [selectedPeriod, setSelectedPeriod] =
    useState("");

  const [selectedBudget, setSelectedBudget] =
    useState("");

  const [loadingHistory, setLoadingHistory] =
    useState(false);

  /* =====================================================
     LOAD PERIOD + BUDGET
  ===================================================== */

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);
      setError(false);

      try {
        const [
          periodResponse,
          budgetResponse,
        ] = await Promise.all([
          axios.get(
            "/pengaturan/periode",
          ),

          axios.get(
            "/company/accounting/budgets",
          ),
        ]);

        if (!mounted) {
          return;
        }

        const periodData =
          Array.isArray(
            periodResponse.data,
          )
            ? periodResponse.data
            : periodResponse.data?.data ??
              [];

        const budgetData =
          Array.isArray(
            budgetResponse.data,
          )
            ? budgetResponse.data
            : budgetResponse.data?.data ??
              [];

        setPeriods(
          periodData,
        );

        setBudgets(
          budgetData,
        );
      } catch (requestError) {
        console.error(
          "LOAD RIWAYAT ANGGARAN ERROR",
          requestError,
        );

        if (mounted) {
          setError(true);
          setPeriods([]);
          setBudgets([]);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, []);

  /* =====================================================
     PERIOD OPTIONS
     
     HANYA:
     - PERIODE LALU
     - PERIODE BERJALAN
     
     TIDAK:
     - PERIODE MENDATANG
  ===================================================== */

  const periodOptions =
    useMemo(() => {
      const now =
        new Date();

      const currentYear =
        now.getFullYear();

      const currentMonth =
        now.getMonth() + 1;

      const unique =
        new Map<
          string,
          {
            label: string;
            value: string;
          }
        >();

      const addPeriod = (
        year: number,
        month: number,
        label?: string | null,
      ) => {
        if (
          year > currentYear ||
          (
            year ===
              currentYear &&
            month >
              currentMonth
          )
        ) {
          return;
        }

        const value =
          `${year}-${month}`;

        if (
          unique.has(value)
        ) {
          return;
        }

        unique.set(
          value,
          {
            label:
              label ??
              getPeriodLabel(
                month,
                year,
              ),
            value,
          },
        );
      };

      periods.forEach(
        (period) => {
          addPeriod(
            period.year,
            period.month,
            period.label,
          );
        },
      );

      budgets.forEach(
        (budget) => {
          if (
            budget.period_year &&
            budget.period_month
          ) {
            addPeriod(
              budget.period_year,
              budget.period_month,
            );
          }
        },
      );

      return Array.from(
        unique.values(),
      ).sort((a, b) => {
        const [
          ay,
          am,
        ] = a.value
          .split("-")
          .map(Number);

        const [
          by,
          bm,
        ] = b.value
          .split("-")
          .map(Number);

        return (
          by * 100 +
          bm -
          (ay * 100 + am)
        );
      });
    }, [
      periods,
      budgets,
    ]);

  /* =====================================================
     FILTER BUDGET
  ===================================================== */

  const filteredBudgets =
    useMemo(() => {
      if (
        !selectedPeriod
      ) {
        return [];
      }

      const [
        year,
        month,
      ] = selectedPeriod
        .split("-")
        .map(Number);

      return budgets
        .filter(
          (budget) =>
            Number(
              budget.period_year,
            ) === year &&
            Number(
              budget.period_month,
            ) === month,
        )
        .sort((a, b) =>
          (
            a.name ?? ""
          ).localeCompare(
            b.name ?? "",
            "id",
          ),
        );
    }, [
      budgets,
      selectedPeriod,
    ]);

  const budgetOptions =
    useMemo(
      () =>
        filteredBudgets.map(
          (budget) => ({
            label:
              budget.name ??
              "Anggaran",
            value:
              budget.id,
          }),
        ),
      [filteredBudgets],
    );

  /* =====================================================
     PERIOD CHANGE
  ===================================================== */

  const handlePeriodChange =
    (value: string) => {
      setSelectedPeriod(
        value,
      );

      setSelectedBudget(
        "",
      );

      setHistory([]);
    };

  /* =====================================================
     LOAD HISTORY
  ===================================================== */

  useEffect(() => {
    if (
      !selectedBudget
    ) {
      setHistory([]);
      return;
    }

    let mounted = true;

    const loadHistory =
      async () => {
        setLoadingHistory(
          true,
        );

        try {
          const response =
            await axios.get(
              `/company/accounting/budgets/${selectedBudget}/history`,
            );

          if (!mounted) {
            return;
          }

          const data =
            response.data;

          const historyData =
            data?.history ??
            data?.data ??
            data ??
            [];

          setHistory(
            Array.isArray(
              historyData,
            )
              ? historyData
              : [],
          );
        } catch (requestError) {
          console.error(
            "LOAD BUDGET HISTORY ERROR",
            requestError,
          );

          if (mounted) {
            setHistory([]);
          }
        } finally {
          if (mounted) {
            setLoadingHistory(
              false,
            );
          }
        }
      };

    loadHistory();

    return () => {
      mounted = false;
    };
  }, [
    selectedBudget,
  ]);

  /* =====================================================
     SELECTED BUDGET
  ===================================================== */

  const selectedBudgetData =
    useMemo(
      () =>
        budgets.find(
          (budget) =>
            budget.id ===
            selectedBudget,
        ) ?? null,
      [
        budgets,
        selectedBudget,
      ],
    );

  /* =====================================================
     HISTORY SORT
  ===================================================== */

  const sortedHistory =
    useMemo(
      () =>
        [...history].sort(
          (a, b) =>
            Number(
              b.version ?? 0,
            ) -
            Number(
              a.version ?? 0,
            ),
        ),
      [history],
    );

  const latestVersion =
    sortedHistory[0] ??
    null;

  /* =====================================================
     SUMMARY
  ===================================================== */

  const currentTotal =
    Number(
      selectedBudgetData?.total_amount ??
        selectedBudgetData?.budget_amount ??
        latestVersion?.total_amount ??
        0,
    );

  const totalRealization =
    Number(
      latestVersion?.total_realization ??
        0,
    );

  const remaining =
    currentTotal -
    totalRealization;

  const periodLabel =
    selectedBudgetData
      ? getPeriodLabel(
          selectedBudgetData.period_month,
          selectedBudgetData.period_year,
        )
      : "-";

  /* =====================================================
     RENDER
  ===================================================== */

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
        title="Riwayat Anggaran"
        subtitle="Telusuri versi dan perubahan anggaran berdasarkan periode."
        icon={
          <History size={23} />
        }
        className="mt-6"
        backButton={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div
          className="
            rounded-2xl
            border
            border-[var(--danger)]/20
            bg-[var(--danger)]/5
            px-4
            py-3
            text-xs
            text-[var(--danger)]
          "
        >
          Gagal memuat data periode
          dan anggaran.
        </div>
      )}

      {/* =================================================
          FILTER
      ================================================= */}

      <section
        className="
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          sm:p-5
        "
      >
        <div
          className="
            mb-4
            flex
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
              text-[var(--primary)]
            "
          >
            <CalendarDays
              size={16}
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
              Pilih Periode
            </p>

            <p
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Periode mendatang tidak
              ditampilkan.
            </p>
          </div>
        </div>

        <div
          className="
            grid
            gap-4
            md:grid-cols-2
          "
        >
          <SearchableSelect
            label="Periode Anggaran"
            value={
              selectedPeriod
            }
            onChange={(
              value,
            ) => {
              const normalized =
                Array.isArray(
                  value,
                )
                  ? String(
                      value[0] ??
                        "",
                    )
                  : String(
                      value ??
                        "",
                    );

              handlePeriodChange(
                normalized,
              );
            }}
            disabled={
              loading
            }
            options={
              periodOptions
            }
          />

          <SearchableSelect
            label="Anggaran"
            value={
              selectedBudget
            }
            onChange={(
              value,
            ) => {
              const normalized =
                Array.isArray(
                  value,
                )
                  ? String(
                      value[0] ??
                        "",
                    )
                  : String(
                      value ??
                        "",
                    );

              setSelectedBudget(
                normalized,
              );
            }}
            disabled={
              !selectedPeriod ||
              loading
            }
            options={
              budgetOptions
            }
          />
        </div>
      </section>

      {/* =================================================
          INITIAL STATE
      ================================================= */}

      {!selectedPeriod &&
        !loading && (
          <EmptyState
            variant="dashed"
            title="Pilih periode anggaran"
            description="Pilih periode untuk melihat anggaran yang tersedia dan riwayat versinya."
          />
        )}

      {/* =================================================
          NO BUDGET
      ================================================= */}

      {selectedPeriod &&
        !selectedBudget &&
        !loading &&
        filteredBudgets.length ===
          0 && (
          <EmptyState
            variant="dashed"
            title="Belum ada anggaran"
            description={`Belum terdapat anggaran pada periode ${getPeriodLabel(
              Number(
                selectedPeriod.split(
                  "-",
                )[1],
              ),
              Number(
                selectedPeriod.split(
                  "-",
                )[0],
              ),
            )}.`}
          />
        )}

      {/* =================================================
          SELECTED BUDGET SUMMARY
      ================================================= */}

      {selectedBudget &&
        selectedBudgetData && (
          <section
            className="
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
            "
          >
            <div
              className="
                flex
                flex-col
                gap-4
                px-4
                py-4
                sm:flex-row
                sm:items-center
                sm:justify-between
                sm:px-5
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
                  {selectedBudgetData.status && (
                    <StatusBadge
                      status={
                        selectedBudgetData.status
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
                      text-[9px]
                      font-semibold
                      text-[var(--text-soft)]
                    "
                  >
                    <CalendarDays
                      size={11}
                    />

                    {periodLabel}
                  </span>
                </div>

                <h2
                  className="
                    mt-3
                    truncate
                    text-base
                    font-bold
                    text-[var(--fg)]
                    sm:text-lg
                  "
                  title={
                    selectedBudgetData.name ??
                    "Anggaran"
                  }
                >
                  {
                    selectedBudgetData.name
                  }
                </h2>

                <p
                  className="
                    mt-1
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  {history.length}{" "}
                  versi tersimpan
                </p>
              </div>

              <div
                className="
                  shrink-0
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-4
                  py-3
                  sm:min-w-[210px]
                  sm:text-right
                "
              >
                <p
                  className="
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.12em]
                    text-[var(--text-soft)]
                  "
                >
                  Nilai Anggaran
                </p>

                <p
                  className="
                    mt-1
                    text-base
                    font-bold
                    text-[var(--primary)]
                  "
                >
                  {formatRupiah(
                    currentTotal,
                  )}
                </p>
              </div>
            </div>

            <div
              className="
                grid
                grid-cols-2
                border-t
                border-[var(--border-soft)]
                sm:grid-cols-3
              "
            >
              <div
                className="
                  px-4
                  py-3
                  sm:px-5
                "
              >
                <p
                  className="
                    text-[9px]
                    text-[var(--text-soft)]
                  "
                >
                  Versi
                </p>

                <p
                  className="
                    mt-0.5
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {latestVersion
                    ? Number(
                        latestVersion.version ??
                          0,
                      ) === 0
                      ? "Awal"
                      : `Revisi ${latestVersion.version}`
                    : "-"}
                </p>
              </div>

              <div
                className="
                  border-l
                  border-[var(--border-soft)]
                  px-4
                  py-3
                  sm:px-5
                "
              >
                <p
                  className="
                    text-[9px]
                    text-[var(--text-soft)]
                  "
                >
                  Realisasi
                </p>

                <p
                  className="
                    mt-0.5
                    text-sm
                    font-bold
                    text-[var(--success)]
                  "
                >
                  {formatRupiah(
                    totalRealization,
                  )}
                </p>
              </div>

              <div
                className="
                  col-span-2
                  border-t
                  border-[var(--border-soft)]
                  px-4
                  py-3
                  sm:col-span-1
                  sm:border-l
                  sm:border-t-0
                  sm:px-5
                "
              >
                <p
                  className="
                    text-[9px]
                    text-[var(--text-soft)]
                  "
                >
                  Sisa Anggaran
                </p>

                <p
                  className={`
                    mt-0.5
                    text-sm
                    font-bold
                    ${
                      remaining >= 0
                        ? "text-[var(--success)]"
                        : "text-[var(--danger)]"
                    }
                  `}
                >
                  {formatRupiah(
                    Math.abs(
                      remaining,
                    ),
                  )}
                </p>
              </div>
            </div>
          </section>
        )}

      {/* =================================================
          LOADING HISTORY
      ================================================= */}

      {selectedBudget &&
        loadingHistory && (
          <div
            className="
              flex
              min-h-[240px]
              items-center
              justify-center
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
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
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Memuat riwayat anggaran...
              </p>
            </div>
          </div>
        )}

      {/* =================================================
          HISTORY TIMELINE
      ================================================= */}

      {selectedBudget &&
        !loadingHistory &&
        history.length > 0 && (
          <section>
            <div
              className="
                mb-4
                flex
                items-end
                justify-between
                gap-4
              "
            >
              <div>
                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-[var(--primary)]
                  "
                >
                  Version History
                </p>

                <h3
                  className="
                    mt-1
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Perjalanan Anggaran
                </h3>
              </div>

              <span
                className="
                  shrink-0
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                {history.length}{" "}
                versi
              </span>
            </div>

            <div
              className="
                relative
                space-y-3
              "
            >
              {/* TIMELINE LINE */}

              <div
                className="
                  absolute
                  bottom-6
                  left-[19px]
                  top-6
                  hidden
                  w-px
                  bg-[var(--border-soft)]
                  sm:block
                "
              />

              {sortedHistory.map(
                (
                  entry,
                  index,
                ) => {
                  const isLatest =
                    index === 0;

                  const version =
                    Number(
                      entry.version ??
                        0,
                    );

                  const total =
                    Number(
                      entry.total_amount ??
                        0,
                    );

                  const realization =
                    Number(
                      entry.total_realization ??
                        0,
                    );

                  const entryRemaining =
                    total -
                    realization;

                  return (
                    <div
                      key={
                        entry.id
                      }
                      className="
                        relative
                        sm:pl-12
                      "
                    >
                      {/* TIMELINE DOT */}

                      <div
                        className={`
                          absolute
                          left-[9px]
                          top-5
                          hidden
                          h-5
                          w-5
                          items-center
                          justify-center
                          rounded-full
                          border-4
                          border-[var(--card)]
                          sm:flex
                          ${
                            isLatest
                              ? "bg-[var(--primary)]"
                              : "bg-[var(--text-soft)]"
                          }
                        `}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/dashboard/keuangan/anggaran/riwayat/${entry.id}`,
                          )
                        }
                        className={`
                          group
                          block
                          w-full
                          rounded-2xl
                          border
                          bg-[var(--card)]
                          p-4
                          text-left
                          transition-all
                          duration-200
                          ${
                            isLatest
                              ? "border-[var(--primary)]/25 shadow-sm"
                              : "border-[var(--border-soft)]"
                          }
                          hover:border-[var(--primary)]/25
                          hover:bg-[var(--surface-soft)]/40
                          focus:outline-none
                          focus-visible:ring-2
                          focus-visible:ring-[var(--primary)]
                        `}
                      >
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
                          {/* LEFT */}

                          <div className="min-w-0">
                            <div
                              className="
                                flex
                                flex-wrap
                                items-center
                                gap-2
                              "
                            >
                              <span
                                className="
                                  inline-flex
                                  items-center
                                  gap-1
                                  rounded-lg
                                  bg-[var(--brand-primary-soft)]
                                  px-2
                                  py-1
                                  text-[9px]
                                  font-bold
                                  text-[var(--primary)]
                                "
                              >
                                {version ===
                                0
                                  ? "Versi Awal"
                                  : `Revisi ${version}`}
                              </span>

                              <StatusBadge
                                status={entry.status}
                              />

                              {isLatest && (
                                <span
                                  className="
                                    rounded-full
                                    border
                                    border-[var(--success)]/20
                                    bg-[var(--success)]/10
                                    px-2
                                    py-0.5
                                    text-[8px]
                                    font-bold
                                    text-[var(--success)]
                                  "
                                >
                                  Saat Ini
                                </span>
                              )}
                            </div>

                            <h4
                              className="
                                mt-3
                                truncate
                                text-sm
                                font-bold
                                text-[var(--fg)]
                                transition-colors
                                duration-150
                                group-hover:text-[var(--primary)]                                
                              "
                              title={entry.name ?? "Anggaran"}
                            >
                              {entry.name ?? "Anggaran"}
                            </h4>

                            <div
                              className="
                                mt-1.5
                                flex
                                flex-wrap
                                items-center
                                gap-x-3
                                gap-y-1
                                text-[9px]
                                text-[var(--text-soft)]
                                transition-colors
                                duration-150
                                group-hover:text-[var(--primary)]                                
                              "
                            >
                              <span>
                                {getPeriodLabel(
                                  entry.period_month,
                                  entry.period_year,
                                )}
                              </span>

                              <span>
                                •
                              </span>

                              <span>
                                {formatDate(
                                  entry.created_at,
                                )}
                              </span>
                            </div>
                          </div>

                          {/* RIGHT */}

                          <div
                            className="
                              flex
                              flex-col
                              gap-3
                              sm:flex-row
                              sm:items-center
                            "
                          >
                            <div
                              className="
                                grid
                                grid-cols-2
                                gap-x-6
                                gap-y-2
                                rounded-xl
                                bg-[var(--surface-soft)]
                                px-3
                                py-2.5
                                sm:min-w-[300px]
                              "
                            >
                              <div>
                                <p
                                  className="
                                    text-[8px]
                                    font-semibold
                                    uppercase
                                    tracking-[0.08em]
                                    text-[var(--text-soft)]
                                  "
                                >
                                  Anggaran
                                </p>

                                <p
                                  className="
                                    mt-0.5
                                    text-xs
                                    font-bold
                                    text-[var(--primary)]
                                  "
                                >
                                  {formatRupiah(
                                    total,
                                  )}
                                </p>
                              </div>

                              <div className="text-right">
                                <p
                                  className="
                                    text-[8px]
                                    font-semibold
                                    uppercase
                                    tracking-[0.08em]
                                    text-[var(--text-soft)]
                                  "
                                >
                                  Sisa
                                </p>

                                <p
                                  className={`
                                    mt-0.5
                                    text-xs
                                    font-bold
                                    ${
                                      entryRemaining >=
                                      0
                                        ? "text-[var(--success)]"
                                        : "text-[var(--danger)]"
                                    }
                                  `}
                                >
                                  {formatRupiah(
                                    Math.abs(
                                      entryRemaining,
                                    ),
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                },
              )}
            </div>
          </section>
        )}

      {/* =================================================
          NO HISTORY
      ================================================= */}

      {selectedBudget &&
        !loadingHistory &&
        history.length === 0 && (
          <EmptyState
            variant="dashed"
            title="Belum ada riwayat versi"
            description="Anggaran ini belum memiliki data histori revisi."
          />
        )}
    </div>
  );
}
