//=================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\[id]\page.tsx
//=================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  FileEdit,
  History,
  Layers3,
  Pencil,
  PieChart,
  Wallet,
} from "lucide-react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

import BudgetEntityCard from "../components/BudgetEntityCard";
import BudgetCategoryRow from "../components/BudgetCategoryRow";
import BudgetItemRow from "../components/BudgetItemRow";
import BudgetActionDialog, { type BudgetDialogKind } from "../components/BudgetActionDialog";

/* =====================================================
   TYPES
===================================================== */

type BudgetStatus =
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
  description?: string | null;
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

  status?: BudgetStatus;
  approval_status?: "pending" | "approved" | "rejected" | "cancelled" | null;
  is_revision?: boolean;
  parent_budget_id?: string | null;

  total_amount?: number | null;
  budget_amount?: number | null;
  total_budget?: number | null;

  total_realization?: number | null;
  realization_total?: number | null;

  note?: string | null;

  created_at?: string | null;
  updated_at?: string | null;

  created_by_name?: string | null;

  revised_at?: string | null;
  revised_by_name?: string | null;

  allocations?: BudgetAllocation[];
  items?: BudgetItem[];
};

type BudgetCategory = {
  id: string;
  name: string;
  description?: string | null;

  total_amount: number;
  realization_total: number;

  items: BudgetItem[];

  allocation_id: string;
  allocation_name: string;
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

const formatDate = (
  value?: string | null,
) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString(
    "id-ID",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  );
};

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

export default function DetailAnggaranPage() {
  const router = useRouter();

  const params =
    useParams<{ id: string }>();

  const budgetId =
    params.id;

  const [budget, setBudget] =
    useState<BudgetDetail | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(false);

  const [finalizing, setFinalizing] =
    useState(false);

  const [actionDialog, setActionDialog] = useState<{
    kind: BudgetDialogKind;
    title: string;
    description: string;
    confirmLabel?: string;
  } | null>(null);

  const [openCategories, setOpenCategories] =
    useState<Record<string, boolean>>(
      {},
    );
  const [openAllocations, setOpenAllocations] =
    useState<Record<string, boolean>>({});

  /* ===================================================
     LOAD DATA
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
          "LOAD BUDGET DETAIL ERROR",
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
    useMemo<BudgetAllocation[]>(
      () => {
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
          Array.isArray(
            budget.items,
          ) &&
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
      },
      [budget],
    );

  /* ===================================================
     BUILD CATEGORIES
  =================================================== */

  const categories =
    useMemo<BudgetCategory[]>(
      () => {
        const result: BudgetCategory[] =
          [];

        allocations.forEach(
          (allocation) => {
            const categoryMap =
              new Map<
                string,
                BudgetCategory
              >();

            (
              allocation.items ?? []
            ).forEach(
              (item) => {
                const categoryId =
                  item.expense_category_id ??
                  `uncategorized-${allocation.id}`;

                const categoryName =
                  item.expense_category_name?.trim() ||
                  "Kategori Pengeluaran";

                const budgetAmount =
                  Number(
                    item.budget_amount ??
                      0,
                  );

                const realization =
                  Number(
                    item.realization_total ??
                      0,
                  );

                const existing =
                  categoryMap.get(
                    categoryId,
                  );

                if (existing) {
                  existing.items.push(
                    item,
                  );

                  existing.total_amount +=
                    budgetAmount;

                  existing.realization_total +=
                    realization;

                  return;
                }

                categoryMap.set(
                  categoryId,
                  {
                    id: `${allocation.id}-${categoryId}`,
                    name: categoryName,
                    description:
                      item.expense_category_description?.trim() ||
                      null,

                    total_amount:
                      budgetAmount,

                    realization_total:
                      realization,

                    items: [item],

                    allocation_id:
                      allocation.id,

                    allocation_name:
                      allocation.name ||
                      "Alokasi Utama",
                  },
                );
              },
            );

            categoryMap.forEach(
              (category) => {
                result.push(
                  category,
                );
              },
            );
          },
        );

        return result;
      },
      [allocations],
    );

  const allocationGroups = useMemo(
    () => allocations.map((allocation) => ({
      ...allocation,
      categories: categories.filter((category) => category.allocation_id === allocation.id),
    })),
    [allocations, categories],
  );

  /* ===================================================
     TOTALS
  =================================================== */

  const calculatedBudget =
    useMemo(
      () =>
        allocations.reduce(
          (
            total,
            allocation,
          ) =>
            total +
            (
              allocation.items ??
              []
            ).reduce(
              (
                subtotal,
                item,
              ) =>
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

  const calculatedRealization =
    useMemo(
      () =>
        allocations.reduce(
          (
            total,
            allocation,
          ) =>
            total +
            (
              allocation.items ??
              []
            ).reduce(
              (
                subtotal,
                item,
              ) =>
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

  const totalBudget =
    Number(
      budget?.total_amount ??
        budget?.total_budget ??
        budget?.budget_amount ??
        calculatedBudget,
    );

  const totalRealization =
    Number(
      budget?.total_realization ??
        budget?.realization_total ??
        calculatedRealization,
    );

  const remaining =
    totalBudget -
    totalRealization;

  const realizationPercentage =
    totalBudget > 0
      ? Math.min(
          Math.max(
            (totalRealization /
              totalBudget) *
              100,
            0,
          ),
          100,
        )
      : 0;

  const isDraft =
    budget?.status === "draft";
  const approvalPending =
    isDraft && budget?.approval_status === "pending";

  /* ===================================================
     COUNTS
  =================================================== */

  const allocationCount =
    allocations.length;

  const categoryCount =
    categories.length;

  const itemCount =
    categories.reduce(
      (
        total,
        category,
      ) =>
        total +
        category.items.length,
      0,
    );

  /* ===================================================
     PERIOD
  =================================================== */

  const periodLabel =
    getPeriodLabel(
      budget?.period_month,
      budget?.period_year,
    );

  /* ===================================================
     TOGGLE CATEGORY
  =================================================== */

  const toggleCategory = (
    categoryId: string,
  ) => {
    setOpenCategories(
      (previous) => ({
        ...previous,
        [categoryId]:
          !previous[categoryId],
      }),
    );
  };

  /* ===================================================
     FINALIZE
  =================================================== */

  const requestFinalize = () => {
    if (
      !budgetId ||
      finalizing ||
      budget?.status !== "draft" ||
      budget?.approval_status === "pending"
    ) {
      return;
    }

    setActionDialog({
      kind: "confirm",
      title: "Finalisasi anggaran?",
      description: "Anggaran ini akan berubah dari Draft menjadi Aktif dan mulai digunakan sebagai acuan. Pastikan seluruh alokasi dan nilainya sudah benar.",
      confirmLabel: "Finalisasi Anggaran",
    });
  };

  const handleFinalize = async () => {
    if (!budgetId || finalizing || budget?.status !== "draft" || budget?.approval_status === "pending") return;
    setFinalizing(true);

    try {
      const response =
        await axios.post(
          `/company/accounting/budgets/${budgetId}/finalize`,
        );

      const finalizedBudget =
        response.data?.data ??
        response.data;

      const approvalRequired = finalizedBudget?.approval_required === true;

      setBudget(
        (previous) => ({
          ...previous,
          ...finalizedBudget,
          status: approvalRequired ? previous?.status : "active",
          approval_status: approvalRequired ? "pending" : "approved",
        }),
      );

      setActionDialog({
        kind: "success",
        title: approvalRequired ? "Finalisasi diajukan untuk approval" : "Anggaran berhasil difinalisasi",
        description: approvalRequired
          ? "Anggaran tetap berstatus Draft sampai seluruh tahap approval selesai. Setelah disetujui, statusnya akan berubah menjadi Aktif."
          : "Anggaran kini berstatus Aktif dan dapat digunakan sebagai acuan pengeluaran.",
      });
    } catch (requestError: any) {
      console.error(
        "FINALIZE BUDGET ERROR",
        requestError,
      );

      setActionDialog({
        kind: "error",
        title: "Finalisasi gagal",
        description: requestError?.response?.data?.message || "Anggaran belum dapat difinalisasi. Silakan coba lagi.",
      });
    } finally {
      setFinalizing(false);
    }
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
        title={
          budget?.name ??
          "Detail Anggaran"
        }
        subtitle={
          approvalPending
            ? "Anggaran sedang menunggu persetujuan. Versi ini belum dapat digunakan untuk permintaan dana."
            : isDraft
            ? "Review dan finalisasi periode anggaran sebelum digunakan."
            : "Detail periode, alokasi, kategori, dan realisasi anggaran."
        }
        icon={
          <Wallet size={23} />
        }
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

      {/* =================================================
          LOADING
      ================================================= */}

      {loading && (
        <div
          className="
            flex
            min-h-[280px]
            items-center
            justify-center
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
          "
        >
          <div className="text-center">
            <span
              className="
                mx-auto
                block
                h-9
                w-9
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
              Memuat detail anggaran...
            </p>

            <p
              className="
                mt-1
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Menyiapkan periode dan
              rincian anggaran.
            </p>
          </div>
        </div>
      )}

      {/* =================================================
          ERROR
      ================================================= */}

      {!loading &&
        error && (
          <div
            className="
              flex
              min-h-[280px]
              items-center
              justify-center
              rounded-2xl
              border
              border-[var(--danger)]/20
              bg-[var(--danger)]/5
              px-5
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
                  font-bold
                  text-[var(--fg)]
                "
              >
                Gagal memuat anggaran
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Data periode anggaran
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
        )}

      {/* =================================================
          CONTENT
      ================================================= */}

      {!loading &&
        !error &&
        budget && (
          <>
            {/* ===========================================
                PERIOD HERO
            =========================================== */}

            <section
              className="
                overflow-hidden
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                shadow-sm
              "
            >
              <div
                className="
                  relative
                  overflow-hidden
                  px-5
                  py-5
                  sm:px-6
                  sm:py-6
                "
              >
                {/* subtle accent */}

                <div
                  className="
                    pointer-events-none
                    absolute
                    -right-16
                    -top-16
                    h-40
                    w-40
                    rounded-full
                    bg-[var(--primary)]/5
                    blur-2xl
                  "
                />

                <div
                  className="
                    relative
                    flex
                    flex-col
                    gap-5
                    lg:flex-row
                    lg:items-center
                    lg:justify-between
                  "
                >
                  {/* LEFT */}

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
                    <StatusPill
                      status={budget.status}
                      size="xs"
                    />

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
                        text-xl
                        font-bold
                        tracking-tight
                        text-[var(--fg)]
                        sm:text-2xl
                      "
                      title={
                        budget.name ??
                        "Periode Anggaran"
                      }
                    >
                      {budget.name ??
                        "Periode Anggaran"}
                    </h2>

                    <p
                      className="
                        mt-1.5
                        max-w-2xl
                        text-[10px]
                        leading-5
                        text-[var(--text-soft)]
                        sm:text-xs
                      "
                    >
                      Periode{" "}
                      <span className="font-semibold text-[var(--fg)]">
                        {periodLabel}
                      </span>{" "}
                      dengan{" "}
                      <span className="font-semibold text-[var(--fg)]">
                        {allocationCount} alokasi
                      </span>
                      ,{" "}
                      <span className="font-semibold text-[var(--fg)]">
                        {categoryCount} kategori
                      </span>
                      , dan{" "}
                      <span className="font-semibold text-[var(--fg)]">
                        {itemCount} jenis pengeluaran
                      </span>
                      .
                    </p>

                    {/* META */}

                    <div
                      className="
                        mt-3
                        flex
                        flex-wrap
                        items-center
                        gap-x-4
                        gap-y-1
                        text-[9px]
                        text-[var(--text-soft)]
                      "
                    >
                      {budget.created_at && (
                        <span>
                          Dibuat{" "}
                          {formatDate(
                            budget.created_at,
                          )}
                        </span>
                      )}

                      {budget.created_by_name && (
                        <span>
                          Oleh{" "}
                          <span className="font-semibold text-[var(--fg)]">
                            {
                              budget.created_by_name
                            }
                          </span>
                        </span>
                      )}

                      {budget.revised_at && (
                        <span>
                          Direvisi{" "}
                          {formatDate(
                            budget.revised_at,
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* RIGHT TOTAL */}

                  <div
                    className="
                      shrink-0
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      px-5
                      py-4
                      lg:min-w-[250px]
                      lg:text-right
                    "
                  >
                    <p
                      className="
                        text-[8px]
                        font-bold
                        uppercase
                        tracking-[0.14em]
                        text-[var(--text-soft)]
                      "
                    >
                      Total Anggaran
                    </p>

                    <p
                      className="
                        mt-1
                        text-xl
                        font-bold
                        tracking-tight
                        text-[var(--primary)]
                        sm:text-2xl
                      "
                    >
                      {formatRupiah(
                        totalBudget,
                      )}
                    </p>

                    {isDraft && (
                      <p
                        className="
                          mt-1
                          text-[9px]
                          font-medium
                          text-[var(--warning)]
                        "
                      >
                        Menunggu finalisasi
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* ===========================================
                ACTIVE / CLOSED SUMMARY
            =========================================== */}

            {!isDraft && (
              <>
                <div
                  className="
                    grid
                    grid-cols-1
                    gap-4
                    md:grid-cols-3
                  "
                >
                  {/* TOTAL */}

                  <div
                    className="
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      p-4
                      shadow-sm
                    "
                  >
                    <div
                      className="
                        flex
                        items-center
                        justify-between
                        gap-3
                      "
                    >
                      <div>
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
                            text-[var(--fg)]
                          "
                        >
                          {formatRupiah(
                            totalBudget,
                          )}
                        </p>
                      </div>

                      <div
                        className="
                          flex
                          h-10
                          w-10
                          items-center
                          justify-center
                          rounded-xl
                          bg-[var(--brand-primary-soft)]
                          text-[var(--primary)]
                        "
                      >
                        <Wallet
                          size={17}
                        />
                      </div>
                    </div>
                  </div>

                  {/* REALIZATION */}

                  <div
                    className="
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      p-4
                      shadow-sm
                    "
                  >
                    <div
                      className="
                        flex
                        items-center
                        justify-between
                        gap-3
                      "
                    >
                      <div>
                        <p
                          className="
                            text-[9px]
                            font-semibold
                            uppercase
                            tracking-[0.12em]
                            text-[var(--text-soft)]
                          "
                        >
                          Realisasi
                        </p>

                        <p
                          className="
                            mt-1
                            text-lg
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
                          flex
                          h-10
                          w-10
                          items-center
                          justify-center
                          rounded-xl
                          bg-[var(--success)]/10
                          text-[var(--success)]
                        "
                      >
                        <PieChart
                          size={17}
                        />
                      </div>
                    </div>
                  </div>

                  {/* REMAINING */}

                  <div
                    className="
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      p-4
                      shadow-sm
                    "
                  >
                    <div
                      className="
                        flex
                        items-center
                        justify-between
                        gap-3
                      "
                    >
                      <div>
                        <p
                          className="
                            text-[9px]
                            font-semibold
                            uppercase
                            tracking-[0.12em]
                            text-[var(--text-soft)]
                          "
                        >
                          {remaining >=
                          0
                            ? "Sisa Anggaran"
                            : "Over Budget"}
                        </p>

                        <p
                          className={`
                            mt-1
                            text-lg
                            font-bold
                            ${
                              remaining >=
                              0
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

                      <div
                        className={`
                          flex
                          h-10
                          w-10
                          items-center
                          justify-center
                          rounded-xl
                          ${
                            remaining >=
                            0
                              ? "bg-[var(--warning)]/10 text-[var(--warning)]"
                              : "bg-[var(--danger)]/10 text-[var(--danger)]"
                          }
                        `}
                      >
                        <AlertTriangle
                          size={17}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* REALIZATION PROGRESS */}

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
                        bg-[var(--card)]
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
                      bg-[var(--card)]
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
                </section>
              </>
            )}

            {/* ===========================================
                DRAFT NOTICE
            =========================================== */}

            {isDraft && (
              <section
                className="
                  flex
                  flex-col
                  gap-4
                  rounded-2xl
                  border
                  border-[var(--warning)]/20
                  bg-[var(--warning)]/5
                  px-4
                  py-4
                  sm:flex-row
                  sm:items-center
                  sm:justify-between
                  sm:px-5
                "
              >
                <div
                  className="
                    flex
                    min-w-0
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
                      bg-[var(--warning)]/10
                      text-[var(--warning)]
                    "
                  >
                    <FileEdit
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
                      Anggaran masih dalam
                      tahap draft
                    </p>

                    <p
                      className="
                        mt-1
                        text-[10px]
                        leading-5
                        text-[var(--text-soft)]
                      "
                    >
                      Periksa seluruh kategori
                      dan nilai anggaran sebelum
                      melakukan finalisasi.
                    </p>
                  </div>
                </div>

              </section>
            )}

            {/* ===========================================
                NOTE
            =========================================== */}

            {budget.note && (
              <section
                className="
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--card)]
                  px-5
                  py-4
                "
              >
                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Catatan Anggaran
                </p>

                <p
                  className="
                    mt-2
                    text-xs
                    leading-6
                    text-[var(--fg)]
                  "
                >
                  {budget.note}
                </p>
              </section>
            )}

            {/* ===========================================
                DETAIL HEADER
            =========================================== */}

            <section>
              {categories.length ===
              0 ? (
                <EmptyState
                  variant="dashed"
                  title="Belum ada rincian anggaran"
                  description="Belum terdapat kategori atau jenis pengeluaran pada periode ini."
                />
              ) : (
                <div
                  className="
                    space-y-4
                  "
                >
                  {allocationGroups.map((allocation) => {
                    const allocationOpen = openAllocations[allocation.id] ?? true;
                    const allocationTotal = allocation.categories.reduce((sum, category) => sum + category.total_amount, 0);
                    return (
                      <section key={allocation.id} className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]">
                        <button
                          type="button"
                          aria-expanded={allocationOpen}
                          onClick={() => setOpenAllocations((current) => ({ ...current, [allocation.id]: !allocationOpen }))}
                          className="flex w-full items-center gap-3 bg-[var(--surface-soft)]/50 px-4 py-3 text-left transition-colors hover:bg-[var(--surface-soft)]"
                        >
                          <ChevronDown size={17} className={`shrink-0 text-[var(--primary)] transition-transform ${allocationOpen ? "rotate-0" : "-rotate-90"}`} />
                          <Building2 size={17} className="shrink-0 text-[var(--primary)]" />
                          <span className="min-w-0 flex-1 truncate text-sm font-bold text-[var(--primary)]" title={allocation.name}>
                            {allocation.name || "Alokasi tanpa nama"}
                          </span>
                          <span className="shrink-0 text-xs text-[var(--text-soft)]">
                            {allocation.categories.length} kategori
                          </span>
                          <StatusPill status={budget.status === "active" ? "active" : "draft"} label={budget.status === "active" ? "Aktif" : "Draft"} size="xs" />
                          <span className="shrink-0 text-xs font-bold text-[var(--primary)]">{formatRupiah(allocationTotal)}</span>
                        </button>

                        {allocationOpen && <div className="space-y-3 p-3 sm:p-4">
                          {allocation.categories.map((category) => {
                            const isOpen = openCategories[category.id] ?? true;
                            return (
                        <BudgetCategoryRow
                          key={category.id}
                          category={{
                            id: category.id,
                            name: category.name,
                            description: category.description,
                            total_amount: category.total_amount,
                            items_count: category.items.length,
                          }}
                          open={isOpen}
                          onToggle={() => toggleCategory(category.id)}
                        >
                          {/* =================================
                              TABLE HEADER
                          ================================= */}

                          <div className="min-w-0">
                            <div
                              className="
                                hidden
                                border-[var(--border-soft)]
                                px-3
                                py-2.5
                                text-[8px]
                                font-semibold
                                uppercase
                                tracking-[0.08em]
                                text-[var(--text-soft)]
                                sm:grid
                                sm:grid-cols-[44px_minmax(0,1fr)_160px_160px]
                                sm:items-center
                              "
                            >
                              <div>
                                No
                              </div>

                              <div>
                                Jenis Pengeluaran
                              </div>

                              <div className="text-right">
                                Realisasi
                              </div>

                              <div className="text-right">
                                Sisa Anggaran
                              </div>
                            </div>

                            {/* =================================
                                ITEMS
                            ================================= */}
                            {category.items.map(
                              (
                                item,
                                index,
                              ) => (
                                <BudgetItemRow
                                  key={item.id}
                                  item={{
                                    id: item.id,

                                    expense_type_id:
                                      item.expense_type_id,

                                    expense_type_name:
                                      item.expense_type_name,

                                    expense_type_description:
                                      item.expense_type_description,

                                    budget_amount:
                                      Number(
                                        item.budget_amount ?? 0,
                                      ),

                                    realization_total:
                                      Number(
                                        item.realization_total ?? 0,
                                      ),
                                  }}
                                  index={index}
                                  onDetail={() =>
                                    router.push(
                                      `/dashboard/keuangan/anggaran/budget-item/${item.id}`,
                                    )
                                  }
                                />
                              ),
                            )}
                          </div>
                        </BudgetCategoryRow>
                            );
                          })}
                        </div>}
                      </section>
                    );
                  })}
                </div>
              )}
            </section>

            {/* ===========================================
                FOOTER INSIGHT
            =========================================== */}

            <section
              className="
                grid
                grid-cols-1
                gap-3
                sm:grid-cols-3
              "
            >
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
                  py-3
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
                  <Wallet
                    size={16}
                  />
                </div>

                <div className="min-w-0">
                  <p
                    className="
                      text-[9px]
                      text-[var(--text-soft)]
                    "
                  >
                    Total Anggaran
                  </p>

                  <p
                    className="
                      mt-0.5
                      truncate
                      text-xs
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    {formatRupiah(
                      totalBudget,
                    )}
                  </p>
                </div>
              </div>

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
                  py-3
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
                  <Layers3
                    size={16}
                  />
                </div>

                <div>
                  <p
                    className="
                      text-[9px]
                      text-[var(--text-soft)]
                    "
                  >
                    Struktur
                  </p>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    {allocationCount} alokasi ·{" "}
                    {categoryCount} kategori
                  </p>
                </div>
              </div>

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
                  py-3
                "
              >
                <div
                  className={`
                    flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    ${
                      isDraft
                        ? "bg-[var(--warning)]/10 text-[var(--warning)]"
                        : "bg-[var(--success)]/10 text-[var(--success)]"
                    }
                  `}
                >
                  {isDraft ? (
                    <FileEdit
                      size={16}
                    />
                  ) : (
                    <CheckCircle2
                      size={16}
                    />
                  )}
                </div>

                <div>
                  <p
                    className="
                      text-[9px]
                      text-[var(--text-soft)]
                    "
                  >
                    Status Periode
                  </p>

                  <div className="mt-1">
                    <StatusPill
                      status={budget.status}
                      size="xs"
                    />
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

      {!loading && budget && (
        <StickyActionCard
          icon={<Wallet size={17} />}
          title={
            isDraft
              ? "Draft Anggaran"
              : budget.status === "active"
                ? "Kelola Anggaran"
                : "Riwayat Anggaran"
          }
          description={
            isDraft
              ? "Tinjau alokasi sebelum memfinalisasi anggaran."
              : budget.status === "active"
                ? "Lihat perubahan atau ajukan revisi anggaran."
                : "Anggaran ditutup. Riwayatnya tetap dapat ditinjau."
          }
          actionsClassName="w-full"
          actions={isDraft ? (
            approvalPending ? (
              <ActionButton className="w-full sm:w-auto sm:min-w-64" variant="outline" disabled>
                Menunggu Approval
              </ActionButton>
            ) : (
              <div className="grid w-full grid-cols-2 gap-3">
                <ActionButton
                  variant="outline"
                  className="w-full"
                  icon={Pencil}
                  onClick={() => router.push(
                    budget.is_revision && budget.parent_budget_id
                      ? `/dashboard/keuangan/anggaran/revisi?budgetId=${encodeURIComponent(budget.parent_budget_id)}`
                      : `/dashboard/keuangan/anggaran/tambah?budgetId=${encodeURIComponent(budgetId)}`,
                  )}
                >
                  {budget.is_revision ? "Ubah Draft Revisi" : "Ubah Draft"}
                </ActionButton>
                <ActionButton className="w-full" icon={CheckCircle2} loading={finalizing} onClick={requestFinalize}>
                  Ajukan Finalisasi
                </ActionButton>
              </div>
            )
          ) : budget.status === "active" ? (
            <div className="grid w-full grid-cols-2 gap-3">
              <ActionButton variant="outline" className="w-full" icon={History} onClick={() => router.push(`/dashboard/keuangan/anggaran/riwayat/${budgetId}`)}>Riwayat Anggaran</ActionButton>
              <ActionButton className="w-full" icon={Pencil} onClick={() => router.push(`/dashboard/keuangan/anggaran/revisi?budgetId=${encodeURIComponent(budgetId)}`)}>Revisi Anggaran</ActionButton>
            </div>
          ) : (
            <ActionButton variant="outline" className="w-full sm:w-auto sm:min-w-64" icon={History} onClick={() => router.push(`/dashboard/keuangan/anggaran/riwayat/${budgetId}`)}>Riwayat Anggaran</ActionButton>
          )}
        />
      )}

      {actionDialog && (
        <BudgetActionDialog
          open
          kind={actionDialog.kind}
          title={actionDialog.title}
          description={actionDialog.description}
          confirmLabel={actionDialog.confirmLabel}
          loading={finalizing}
          onClose={() => setActionDialog(null)}
          onConfirm={handleFinalize}
        />
      )}
    </div>
  );
}
