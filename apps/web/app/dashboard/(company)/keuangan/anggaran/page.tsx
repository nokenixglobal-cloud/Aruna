//============================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\page.tsx
//============================================================

"use client";

import Link from "next/link";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import {
  DollarSign,
  Wallet,
  Plus,
  CalendarDays,
  Building2,
  ChevronDown,
  ChevronRight,
  Search,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import SearchableSelect, { type SearchableOption } from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import StatusPill from "@/components/ui/common/StatusPill";

import BudgetSummary from "./components/BudgetSummary";

/* =====================================================
   TYPES
===================================================== */

export type BudgetStatus =
  | "draft"
  | "prepared"
  | "active"
  | "revised"
  | "closed";

export type BudgetItem = {
  id: string;

  expense_category_id?: string | null;
  expense_category_name?: string | null;
  expense_category_description?: string | null;

  expense_type_id?: string | null;
  expense_type_name?: string | null;
  expense_type_description?: string | null;

  budget_amount: number;
  realization_total?: number | null;

  note?: string | null;
  description?: string | null;
};

export type BudgetAllocation = {
  id: string;
  name: string;

  company_unit_uuid?: string | null;
  budget_status?: BudgetStatus;
  allocation_approval_status?: "pending" | "approved" | "rejected" | "cancelled" | null;

  items: BudgetItem[];
};

export type Budget = {
  id: string;
  name: string;

  period_month: number;
  period_year: number;

  status: BudgetStatus;
  approval_status?: "pending" | "approved" | "rejected" | "cancelled" | null;
  is_revision?: boolean;
  has_active_version?: boolean;

  total_amount?: number | null;
  budget_amount?: number | null;

  total_realization?: number | null;
  realization_total?: number | null;

  allocations: BudgetAllocation[];
};

type BudgetCategoryGroup = {
  id: string;
  name: string;
  items: BudgetItem[];
  total: number;
};

/* =====================================================
   HELPERS
===================================================== */

export const formatCurrency = (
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
  ).toLocaleString("id-ID", {
    month: "long",
    year: "numeric",
  });
};

const STATUS_LABEL: Record<
  BudgetStatus,
  string
> = {
  draft: "Draft",
  prepared: "Disiapkan",
  active: "Aktif",
  revised: "Versi Lama",
  closed: "Ditutup",
};

const STATUS_FILTER_OPTIONS: SearchableOption[] = [
  { value: "all", label: "Semua Status" },
  { value: "draft", label: "Draft · Menunggu finalisasi" },
  { value: "prepared", label: "Disiapkan" },
  { value: "active", label: "Aktif" },
  { value: "revised", label: "Versi Lama · Ada revisi" },
  { value: "closed", label: "Ditutup" },
];

const getAllocationIdentity = (allocation: BudgetAllocation) =>
  allocation.company_unit_uuid
    ? `unit:${allocation.company_unit_uuid}`
    : `named:${String(allocation.name ?? "").trim().toLocaleLowerCase("id-ID")}`;

const getAllocationCategories = (
  allocation: BudgetAllocation,
): BudgetCategoryGroup[] => {
  const groups = new Map<string, BudgetCategoryGroup>();
  for (const item of allocation.items ?? []) {
    const id = item.expense_category_id || `category:${item.expense_category_name ?? "lainnya"}`;
    const group = groups.get(id) ?? {
      id,
      name: item.expense_category_name || "Kategori lainnya",
      items: [],
      total: 0,
    };
    group.items.push(item);
    group.total += Number(item.budget_amount ?? 0);
    groups.set(id, group);
  }
  return [...groups.values()];
};

/* =====================================================
   PAGE
===================================================== */

export default function AnggaranPage() {
  const router = useRouter();
  const [budgets, setBudgets] =
    useState<Budget[]>([]);

  const [statusFilter, setStatusFilter] =
    useState<BudgetStatus | "all">("all");

  const [search, setSearch] = useState("");

  const [loading, setLoading] =
    useState(true);

  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);
  const [openPeriods, setOpenPeriods] = useState<Record<string, boolean>>({});
  const [openAllocations, setOpenAllocations] = useState<Record<string, boolean>>({});
  const [openAllocationCategories, setOpenAllocationCategories] = useState<Record<string, boolean>>({});

  /* ===================================================
     FETCH
  =================================================== */

  useEffect(() => {
    let mounted = true;

    const loadBudgets = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const response =
          await axios.get(
            "/company/accounting/budgets",
          );

        if (!mounted) {
          return;
        }

        const data =
          Array.isArray(response.data)
            ? response.data
            : response.data?.data ?? [];

        setBudgets(
          Array.isArray(data)
            ? data
            : [],
        );
      } catch (error) {
        console.error(
          "LOAD BUDGETS ERROR",
          error,
        );

        if (mounted) {
          setBudgets([]);
          setLoadError(error instanceof Error ? error.message : "Data anggaran gagal dimuat.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadBudgets();

    return () => {
      mounted = false;
    };
  }, [reloadVersion]);

  useEffect(() => {
    const requestedStatus = new URLSearchParams(window.location.search).get("status");
    if (["draft", "prepared", "active", "revised", "closed"].includes(requestedStatus ?? "")) {
      setStatusFilter(requestedStatus as BudgetStatus);
    }
  }, []);

	/* ===================================================
		ALL BUDGETS
		Draft tetap terlihat dalam daftar utama.
	=================================================== */

	const visibleBudgets = useMemo(() => {
    const periodGroups = new Map<string, Budget[]>();
    for (const budget of budgets) {
      const key = `${budget.period_year}-${budget.period_month}`;
      const group = periodGroups.get(key) ?? [];
      group.push(budget);
      periodGroups.set(key, group);
    }

    return [...periodGroups.values()].map((periodBudgets) => {
      const primary =
        periodBudgets.find((budget) => budget.status === "draft" && budget.is_revision && budget.approval_status === "pending") ??
        periodBudgets.find((budget) => budget.status === "draft" && budget.is_revision) ??
        periodBudgets.find((budget) => budget.status === "draft") ??
        periodBudgets.find((budget) => budget.status === "active") ??
        periodBudgets.find((budget) => budget.status === "prepared") ??
        periodBudgets[0];

      const allocationSources = [
        ...periodBudgets.filter((budget) => budget.status === "active"),
        primary,
        ...periodBudgets.filter((budget) => budget.id !== primary.id && budget.status === "draft"),
        ...periodBudgets.filter((budget) => budget.id !== primary.id && budget.status === "prepared"),
      ];
      const allocations = new Map<string, BudgetAllocation>();
      for (const source of allocationSources) {
        for (const allocation of source.allocations ?? []) {
          const key = getAllocationIdentity(allocation);
          if (!allocations.has(key)) {
            allocations.set(key, {
              ...allocation,
              budget_status: source.status,
              allocation_approval_status: source.approval_status,
            });
          }
        }
      }

      return {
        ...primary,
        allocations: [...allocations.values()],
        has_active_version: periodBudgets.some((budget) => budget.status === "active"),
      };
    });
  }, [budgets]);

	const financialBudgets = useMemo(
		() => budgets.filter((budget) => budget.status !== "draft" && budget.status !== "revised"),
		[budgets],
	);

  /* ===================================================
     SORT
  =================================================== */

  const sortedBudgets =
    useMemo(() => {
      const statusPriority: Record<
        BudgetStatus,
        number
      > = {
        draft: 0,
        prepared: 1,
        active: 2,
        closed: 3,
        revised: 4,
      };

      return [...visibleBudgets].sort(
        (a, b) => {
          const statusA =
            statusPriority[a.status] ??
            99;

          const statusB =
            statusPriority[b.status] ??
            99;

          if (
            statusA !==
            statusB
          ) {
            return (
              statusA -
              statusB
            );
          }

          if (
            a.period_year !==
            b.period_year
          ) {
            return (
              b.period_year -
              a.period_year
            );
          }

          return (
            b.period_month -
            a.period_month
          );
        },
      );
    }, [visibleBudgets]);

  const filteredBudgets = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("id-ID");
    return sortedBudgets.filter((budget) => {
      const matchesStatus = statusFilter === "all" || budget.status === statusFilter ||
        (statusFilter === "active" && budget.has_active_version === true);
      const periodLabel = getPeriodLabel(budget.period_month, budget.period_year);
      const allocationSearch = (budget.allocations ?? [])
        .map((allocation) => allocation.name)
        .join(" ");
      const matchesSearch = !normalizedSearch || `${budget.name} ${periodLabel} ${allocationSearch}`.toLocaleLowerCase("id-ID").includes(normalizedSearch);
      return matchesStatus && matchesSearch;
    });
  }, [sortedBudgets, statusFilter, search]);

  /* ===================================================
     GLOBAL TOTAL
  =================================================== */

  const totalAnggaran =
    useMemo(() => {
      return financialBudgets.reduce(
        (budgetTotal, budget) =>
          budgetTotal +
          (
            budget.allocations ?? []
          ).reduce(
            (
              allocationTotal,
              allocation,
            ) =>
              allocationTotal +
              (
                allocation.items ?? []
              ).reduce(
                (
                  itemTotal,
                  item,
                ) =>
                  itemTotal +
                  Number(
                    item.budget_amount ??
                      0,
                  ),
                0,
              ),
            0,
          ),
        0,
      );
    }, [financialBudgets]);

  /* ===================================================
     GLOBAL REALIZATION
  =================================================== */

  const totalRealisasi =
    useMemo(() => {
      return financialBudgets.reduce(
        (budgetTotal, budget) =>
          budgetTotal +
          (
            budget.allocations ?? []
          ).reduce(
            (
              allocationTotal,
              allocation,
            ) =>
              allocationTotal +
              (
                allocation.items ?? []
              ).reduce(
                (
                  itemTotal,
                  item,
                ) =>
                  itemTotal +
                  Number(
                    item.realization_total ??
                      0,
                  ),
                0,
              ),
            0,
          ),
        0,
      );
    }, [financialBudgets]);

  /* ===================================================
     GLOBAL REMAINING
  =================================================== */

  const sisaAnggaran =
    totalAnggaran -
    totalRealisasi;

  /* ===================================================
     REALIZATION PERCENTAGE
  =================================================== */

  const realizationPercentage =
    totalAnggaran > 0
      ? Math.min(
          Math.max(
            (totalRealisasi /
              totalAnggaran) *
              100,
            0,
          ),
          100,
        )
      : 0;

  /* ===================================================
     STATUS COUNTS
  =================================================== */

  const activeCount =
    useMemo(
      () =>
        budgets.filter(
          (budget) =>
            budget.status ===
            "active",
        ).length,
      [budgets],
    );

  const draftCount =
    useMemo(
      () =>
        visibleBudgets.filter(
          (budget) =>
            budget.status ===
            "draft",
        ).length,
      [visibleBudgets],
    );

  const closedCount =
    useMemo(
      () =>
        visibleBudgets.filter(
          (budget) =>
            budget.status ===
            "closed",
        ).length,
      [visibleBudgets],
    );

  /* ===================================================
     PERIOD CARD DATA
  =================================================== */

  const getPeriodStats = (
    budget: Budget,
  ) => {
    const categoryIds =
      new Set<string>();

    let typeCount = 0;

    let total = 0;

    let realization = 0;

    for (
      const allocation of
        budget.allocations ?? []
    ) {
      for (
        const item of
          allocation.items ?? []
      ) {
        if (
          item.expense_category_id
        ) {
          categoryIds.add(
            item.expense_category_id,
          );
        } else {
          categoryIds.add(
            `uncategorized-${allocation.id}`,
          );
        }

        typeCount += 1;

        total += Number(
          item.budget_amount ?? 0,
        );

        realization += Number(
          item.realization_total ??
            0,
        );
      }
    }

    return {
      categories:
        categoryIds.size,

      typeCount,

      total,

      realization,

      remaining:
        total - realization,
    };
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-32
        text-[var(--fg)]
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <PageHeader
        title="Anggaran"
        subtitle="Ringkasan dan pemantauan seluruh periode anggaran perusahaan."
        icon={
          <DollarSign size={24} />
        }
        className="mt-6"
      />

      {/* =================================================
          GLOBAL SUMMARY
      ================================================= */}

      <BudgetSummary
        totalAnggaran={
          totalAnggaran
        }
        totalRealisasi={
          totalRealisasi
        }
        sisaAnggaran={
          sisaAnggaran
        }
        realizationPercentage={
          realizationPercentage
        }
        totalBudgetCount={visibleBudgets.filter((budget) => budget.status !== "revised").length}
        activeCount={
          activeCount
        }
        draftCount={
          draftCount
        }
        closedCount={
          closedCount
        }
      />

      <GlassCard className="p-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(190px,0.75fr)_minmax(0,1.5fr)] sm:items-end">
          <SearchableSelect
            label="Status Anggaran"
            ariaLabel="Filter status anggaran"
            options={STATUS_FILTER_OPTIONS}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as BudgetStatus | "all")}
            placeholder="Semua Status"
            searchPlaceholder="Cari status..."
            emptyMessage="Status tidak ditemukan"
          />
          <TextInput
            label="Cari Periode Anggaran"
            value={search}
            onChange={setSearch}
            placeholder="Cari nama anggaran atau periode..."
            iconLeft={<Search size={15} />}
            clearable
          />
        </div>
      </GlassCard>

      {/* =================================================
          LOADING
      ================================================= */}

      {loading && (
        <div
          className="
            flex
            items-center
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-4
            text-sm
            text-[var(--text-soft)]
          "
        >
          <span
            className="
              h-4
              w-4
              animate-spin
              rounded-full
              border-2
              border-[var(--border-soft)]
              border-t-[var(--primary)]
            "
          />

          Memuat data anggaran...
        </div>
      )}

      {/* =================================================
          EMPTY
      ================================================= */}

      {!loading && loadError && (
        <EmptyState
          title="Data anggaran belum dapat dimuat"
          description={loadError}
          action={<ActionButton variant="outline" onClick={() => setReloadVersion((version) => version + 1)}>Coba Lagi</ActionButton>}
        />
      )}

      {!loading && !loadError &&
        budgets.length === 0 && (
          <EmptyState
            title="Belum ada anggaran"
            description="Mulai dengan membuat anggaran pertama. Anggaran yang disimpan akan muncul sebagai draft untuk ditinjau dan difinalisasi."
            action={<ActionButton icon={Plus} onClick={() => router.push("/dashboard/keuangan/anggaran/tambah")}>Buat Anggaran</ActionButton>}
          />
        )}

      {!loading && !loadError && budgets.length > 0 && filteredBudgets.length === 0 && (
        <EmptyState
          title="Anggaran tidak ditemukan"
          description="Ubah filter status atau kata pencarian untuk melihat periode lainnya."
          action={<ActionButton variant="outline" onClick={() => { setStatusFilter("all"); setSearch(""); }}>Reset Filter</ActionButton>}
          variant="compact"
        />
      )}

      {/* =================================================
          PERIOD LIST
      ================================================= */}

      {!loading && !loadError &&
        filteredBudgets.length >
          0 && (
          <section
            className="
              space-y-4
            "
          >
            {/* SECTION HEADER */}

            <div
              className="
                flex
                flex-col
                gap-1
                sm:flex-row
                sm:items-end
                sm:justify-between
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
                  Periode Anggaran
                </p>

                <h2
                  className="
                    mt-1
                    text-base
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Daftar Anggaran
                </h2>
              </div>

              <span
                className="
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                {filteredBudgets.length} dari {budgets.length} periode
              </span>
            </div>

            {/* PERIOD CARDS */}

            <div
              className="
                space-y-3
              "
            >
              {filteredBudgets.map(
                (budget) => {
                  const stats =
                    getPeriodStats(
                      budget,
                    );

                  const percentage =
                    stats.total > 0
                      ? Math.min(
                          Math.max(
                            (stats.realization /
                              stats.total) *
                              100,
                            0,
                          ),
                          100,
                        )
                      : 0;

                  return (
                    <div
                      key={budget.id}
                      className="
                        group
                        overflow-hidden
                        rounded-2xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--card)]
                        transition-all
                        duration-200
                        hover:border-[var(--primary)]/30
                        hover:bg-[var(--surface-soft)]/40
                        hover:shadow-sm
                      "
                    >
                      <button
                        type="button"
                        aria-expanded={openPeriods[budget.id] ?? true}
                        onClick={() => setOpenPeriods((current) => ({ ...current, [budget.id]: !(current[budget.id] ?? true) }))}
                        className="
                          w-full
                          text-left
                          flex
                          flex-col
                          gap-5
                          p-4
                          sm:p-5
                          lg:flex-row
                          lg:items-center
                        "
                      >
                        {/* LEFT */}

                        <div
                          className="
                            flex
                            min-w-0
                            flex-1
                            items-start
                            gap-3
                          "
                        >
                          <div
                            className="
                              flex
                              h-10
                              w-10
                              shrink-0
                              items-center
                              justify-center
                              rounded-xl
                              bg-[var(--brand-primary-soft)]
                              text-[var(--primary)]
                            "
                          >
                            <CalendarDays
                              size={18}
                            />
                          </div>

                          <div
                            className="
                              min-w-0
                              flex-1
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
                              <h3
                                className="
                                  truncate
                                  text-base
                                  font-bold
                                  text-[var(--fg)]
                                  transition-colors
                                  group-hover:text-[var(--primary)]
                                  sm:text-lg
                                "
                                title={
                                  budget.name
                                }
                              >
                                {budget.name?.replace(/\s*\(Revisi.*\)$/i, "") ||
                                  "Periode Anggaran"}
                              </h3>

                              <StatusPill
                                status={budget.status}
                                label={budget.status === "draft" && budget.approval_status === "pending"
                                  ? "Menunggu Approval"
                                  : budget.status === "draft" && budget.approval_status === "rejected"
                                    ? "Perlu Perbaikan"
                                    : budget.status === "draft" && budget.is_revision
                                      ? "Draft Revisi"
                                    : STATUS_LABEL[budget.status]}
                                size="xs"
                              />
                              {budget.has_active_version && budget.status === "draft" && (
                                <StatusPill
                                  status="active"
                                  label="Anggaran Aktif Tetap Berlaku"
                                  size="xs"
                                />
                              )}
                            </div>

                            <div
                              className="
                                mt-2
                                flex
                                flex-wrap
                                items-center
                                gap-x-3
                                gap-y-1
                                text-xs
                                text-[var(--text-soft)]
                              "
                            >
                              <span>
                                {getPeriodLabel(
                                  budget.period_month,
                                  budget.period_year,
                                )}
                              </span>

                              <span className="text-[var(--border-soft)]">
                                •
                              </span>

                              <span>
                                {
                                  stats.categories
                                }{" "}
                                Kategori
                              </span>

                              <span className="text-[var(--border-soft)]">
                                •
                              </span>

                              <span>
                                {
                                  stats.typeCount
                                }{" "}
                                Jenis
                              </span>
                            </div>

                          </div>
                        </div>

                        {/* TOTAL */}

                        <div
                          className="
                            shrink-0
                            lg:min-w-[190px]
                            lg:text-right
                          "
                        >
                          <p
                            className="
                              text-[8px]
                              font-semibold
                              uppercase
                              tracking-[0.1em]
                              text-[var(--text-soft)]
                            "
                          >
                            Total Anggaran
                          </p>

                          <p
                            className="
                              mt-1
                              text-sm
                              font-bold
                              text-[var(--primary)]
                              sm:text-base
                            "
                          >
                            {formatCurrency(
                              stats.total,
                            )}
                          </p>
                        </div>

                        {/* REALIZATION */}

                        <div
                          className="
                            shrink-0
                            lg:min-w-[190px]
                          "
                        >
                          <div
                            className="
                              flex
                              items-center
                              justify-between
                              gap-3
                              lg:justify-end
                            "
                          >
                            <span
                              className="
                                text-[9px]
                                font-medium
                                text-[var(--text-soft)]
                              "
                            >
                              Realisasi
                            </span>

                            <span
                              className="
                                text-[10px]
                                font-semibold
                                text-[var(--fg)]
                              "
                            >
                              {formatCurrency(
                                stats.realization,
                              )}
                            </span>
                          </div>

                          <div
                            className="
                              mt-2
                              h-1.5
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
                                width: `${percentage}%`,
                                background:
                                  "linear-gradient(90deg, var(--primary), var(--secondary))",
                              }}
                            />
                          </div>

                          <div
                            className="
                              mt-1
                              flex
                              items-center
                              justify-between
                              gap-3
                            "
                          >
                            <span
                              className="
                                text-[8px]
                                text-[var(--text-soft)]
                              "
                            >
                              {percentage.toFixed(
                                1,
                              )}
                              %
                            </span>

                            <span
                              className={`
                                text-[8px]
                                font-semibold
                                ${
                                  stats.remaining >=
                                  0
                                    ? "text-[var(--success)]"
                                    : "text-[var(--danger)]"
                                }
                              `}
                            >
                              {stats.remaining >=
                              0
                                ? "Sisa "
                                : "Over "}
                              {formatCurrency(
                                Math.abs(
                                  stats.remaining,
                                ),
                              )}
                            </span>
                          </div>
                        </div>

                        {/* ARROW */}

                        <div
                          className="
                            flex
                            h-9
                            w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            bg-[var(--surface-soft)]
                            text-[var(--text-soft)]
                            transition-all
                            duration-200
                            group-hover:bg-[var(--brand-primary-soft)]
                            group-hover:text-[var(--primary)]
                          "
                        >
                          <ChevronDown size={17} className={`transition-transform duration-200 ${openPeriods[budget.id] ?? true ? "rotate-0" : "-rotate-90"}`} />
                        </div>
                      </button>

                      {/* ALOKASI → KATEGORI → JENIS */}
                      {(openPeriods[budget.id] ?? true) && <div className="border-t border-[var(--border-soft)] bg-[var(--surface-soft)]/20 px-4 py-3 sm:px-5">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
                            Alokasi Anggaran
                          </p>
                          <span className="text-xs text-[var(--text-soft)]">
                            {budget.allocations?.length ?? 0} alokasi
                          </span>
                        </div>

                        {budget.allocations?.length ? (
                          <div className="space-y-2.5">
                            {budget.allocations.map((allocation, allocationIndex) => {
                              const categories = getAllocationCategories(allocation);
                              const allocationTotal = categories.reduce((sum, category) => sum + category.total, 0);
                              const allocationKey = `${budget.id}:${allocation.id}`;
                              const isAllocationOpen = openAllocations[allocationKey] ?? true;
                              const allocationStatus = allocation.budget_status ?? budget.status;

                              return (
                                <div
                                  key={allocation.id}
                                  className="border-b border-[var(--border-soft)]/70 pb-2.5 last:border-0 last:pb-0"
                                >
                                  <button type="button" aria-expanded={isAllocationOpen} onClick={() => setOpenAllocations((current) => ({ ...current, [allocationKey]: !isAllocationOpen }))} className="flex w-full min-w-0 items-center gap-2 text-left">
                                    <span className="w-5 shrink-0 text-right text-xs font-semibold text-[var(--text-soft)]">
                                      {allocationIndex + 1}.
                                    </span>
                                    <ChevronDown size={15} className={`shrink-0 text-[var(--primary)] transition-transform ${isAllocationOpen ? "rotate-0" : "-rotate-90"}`} />
                                    <Building2 size={15} className="shrink-0 text-[var(--primary)]" />
                                    <span className="min-w-0 flex-1 truncate text-sm font-bold text-[var(--primary)]" title={allocation.name}>
                                      {allocation.name || "Alokasi tanpa nama"}
                                    </span>
                                    <StatusPill status={allocationStatus} label={allocationStatus === "active" ? "Aktif" : allocationStatus === "draft" ? "Draft" : STATUS_LABEL[allocationStatus]} size="xs" />
                                    {allocation.company_unit_uuid && (
                                      <span className="shrink-0 rounded-full bg-[var(--brand-primary-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--primary)]">
                                        Company Unit
                                      </span>
                                    )}
                                    <span className="shrink-0 text-xs font-semibold text-[var(--primary)]">
                                      {formatCurrency(allocationTotal)}
                                    </span>
                                  </button>

                                  {isAllocationOpen && categories.length > 0 && (
                                    <div className="ml-7 mt-1.5 space-y-1.5 border-l border-[var(--border-soft)] pl-2.5">
                                      {categories.map((category) => {
                                        const categoryKey = `${allocationKey}:${category.id}`;
                                        const isCategoryOpen = openAllocationCategories[categoryKey] ?? true;
                                        return (
                                          <div key={category.id} className="min-w-0">
                                            <button type="button" aria-expanded={isCategoryOpen} onClick={() => setOpenAllocationCategories((current) => ({ ...current, [categoryKey]: !isCategoryOpen }))} className="flex w-full min-w-0 items-center gap-2 text-left">
                                              <ChevronDown size={13} className={`shrink-0 text-[var(--text-soft)] transition-transform ${isCategoryOpen ? "rotate-0" : "-rotate-90"}`} />
                                              <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-[var(--fg)]" title={category.name}>
                                                {category.name}
                                              </span>
                                              <span className="shrink-0 text-[11px] text-[var(--text-soft)]">
                                                {category.items.length} jenis · {formatCurrency(category.total)}
                                              </span>
                                            </button>
                                            {isCategoryOpen && <div className="ml-4 mt-1 space-y-1">
                                              {category.items.map((item, itemIndex) => (
                                                <div key={item.id || `${category.id}-${itemIndex}`} className="flex min-w-0 items-center gap-1.5">
                                                  <ChevronRight size={11} className="shrink-0 text-[var(--border-soft)]" />
                                                  <span className="min-w-0 flex-1 truncate text-[10px] text-[var(--text-soft)]" title={item.expense_type_name || "Jenis Pengeluaran"}>
                                                    {item.expense_type_name || "Jenis Pengeluaran"}
                                                  </span>
                                                  <span className="shrink-0 text-[10px] font-medium text-[var(--text-soft)]">
                                                    {formatCurrency(Number(item.budget_amount ?? 0))}
                                                  </span>
                                                </div>
                                              ))}
                                            </div>}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-[10px] text-[var(--text-soft)]">
                            Belum ada alokasi anggaran.
                          </p>
                        )}
                      </div>}

                      {/* MOBILE FOOTER */}

                      <div
                        className="
                          flex
                          items-center
                          justify-between
                          gap-3
                          border-t
                          border-[var(--border-soft)]
                          bg-[var(--surface-soft)]/30
                          px-4
                          py-2.5
                        "
                      >
                        <Link href={`/dashboard/keuangan/anggaran/${budget.id}`} className="flex min-w-0 flex-1 items-center justify-between gap-3">
                        <span
                          className="
                            text-xs
                            font-medium
                            text-[var(--text-soft)]
                          "
                        >
                          Lihat detail periode
                        </span>

                        <ChevronRight
                          size={15}
                          className="
                            text-[var(--primary)]
                          "
                        />
                        </Link>
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          </section>
        )}

      <StickyActionCard
        icon={<Wallet size={18} />}
        title="Anggaran Perusahaan"
        description="Buat dan susun alokasi untuk periode anggaran berikutnya."
        action={<ActionButton icon={Plus} onClick={() => router.push("/dashboard/keuangan/anggaran/tambah")}>Anggaran</ActionButton>}
      />
    </div>
  );
}

