//===================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\revisi\page.tsx
//===================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  Save,
  Sparkles,
} from "lucide-react";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import RevisionBudgetSelector from "../components/RevisionBudgetSelector";
import RevisionSummary from "../components/RevisionSummary";
import RevisionCategoryCard, {
  RevisionCategoryData,
} from "../components/RevisionCategoryCard";
import RevisionConfirmModal from "../components/RevisionConfirmModal";
import BudgetActionDialog, { type BudgetDialogKind } from "../components/BudgetActionDialog";

/* =====================================================
   TYPES
===================================================== */

type BudgetStatus =
  | "draft"
  | "prepared"
  | "active"
  | "closed";

type ExpenseCategory = {
  id: string;
  name: string;
  description?: string | null;
};

type ExpenseType = {
  id: string;
  name: string;
  description?: string | null;
};

type BudgetItem = {
  id: string;
  expense_category_id?: string | null;
  expense_category_name?: string | null;
  expense_type_id?: string | null;
  expense_type_name?: string | null;
  expense_type_description?: string | null;
  budget_amount?: number | null;
  note?: string | null;
  description?: string | null;
};

type BudgetAllocation = {
  id: string;
  name: string;
  company_unit_uuid?: string | null;
  items?: BudgetItem[];
};

type BudgetListItem = {
  id: string;
  name: string;
  period_month?: number | null;
  period_year?: number | null;
  status?: BudgetStatus;
  is_revision?: boolean;
  parent_budget_id?: string | null;
  approval_status?: "pending" | "approved" | "rejected" | "cancelled" | null;
  total_amount?: number | null;
  budget_amount?: number | null;
  total_budget?: number | null;
  total_realization?: number | null;
  realization_total?: number | null;
};

type BudgetDetail = {
  id: string;
  name?: string | null;
  period_month?: number | null;
  period_year?: number | null;
  status?: BudgetStatus;
  is_revision?: boolean;
  parent_budget_id?: string | null;
  approval_status?: "pending" | "approved" | "rejected" | "cancelled" | null;
  total_amount?: number | null;
  budget_amount?: number | null;
  total_budget?: number | null;
  total_realization?: number | null;
  realization_total?: number | null;
  allocations?: BudgetAllocation[];
  items?: BudgetItem[];
};

type RevisionType = {
  id: string;
  expense_type_id: string;
  name: string;
  description: string;
  nominal: number;
  note: string;
};

type RevisionGroup = {
  category_id: string;
  types: RevisionType[];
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

const parseNumber = (
  value: string,
) =>
  Number(
    value.replace(/\D/g, ""),
  ) || 0;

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

export default function RevisiAnggaranPage() {
  const router = useRouter();

  const searchParams =
    useSearchParams();

  const initialBudgetId =
    searchParams.get("budgetId") ?? "";

  const revisionSource =
    searchParams.get("source") ?? "";

  const isFundRequestRevision =
    revisionSource === "fund-request";

  const revisionAllocationId =
    searchParams.get("allocationId") ?? "";

  const revisionCategoryId =
    searchParams.get("categoryId") ?? "";

  const revisionTypeId =
    searchParams.get("typeId") ?? "";

    
  const requestedAmount =
    Number(
      searchParams.get("requestedAmount") ?? 0,
    );

  const remainingBudget =
    Number(
      searchParams.get("remainingBudget") ?? 0,
    );

  /* ===================================================
     STATE
  =================================================== */

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [budgets, setBudgets] =
    useState<BudgetListItem[]>([]);

  const [categories, setCategories] =
    useState<ExpenseCategory[]>([]);

  const [typesMap, setTypesMap] =
    useState<
      Record<string, ExpenseType[]>
    >({});

  const [showAddCategory, setShowAddCategory] =
    useState(false);
        
  const [selectedBudgetId, setSelectedBudgetId] =
    useState(initialBudgetId);

  const [selectedPeriod, setSelectedPeriod] =
    useState("");

  const [budget, setBudget] =
    useState<BudgetDetail | null>(null);

  const [revisionApprovalPending, setRevisionApprovalPending] =
    useState(false);

  const [groups, setGroups] =
    useState<RevisionGroup[]>([]);

  const [openModal, setOpenModal] =
    useState(false);

  const [passwordInput, setPasswordInput] =
    useState("");

  const [feedbackDialog, setFeedbackDialog] = useState<{
    kind: BudgetDialogKind;
    title: string;
    description: string;
    confirmLabel?: string;
  } | null>(null);
  const [feedbackIntent, setFeedbackIntent] = useState<"notice" | "cancel" | "success">("notice");
  const [pendingCategoryRemovalId, setPendingCategoryRemovalId] = useState<string | null>(null);

  /* ===================================================
     LOAD BUDGETS + CATEGORIES
  =================================================== */

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);

      try {
        const [
          budgetResponse,
          categoryResponse,
        ] = await Promise.all([
          axios.get(
            "/company/accounting/budgets",
          ),
          axios.get(
            "/company/accounting/expense-categories",
          ),
        ]);

        if (!mounted) {
          return;
        }

        const budgetData =
          Array.isArray(
            budgetResponse.data,
          )
            ? budgetResponse.data
            : budgetResponse.data?.data ??
              [];

        const categoryData =
          Array.isArray(
            categoryResponse.data,
          )
            ? categoryResponse.data
            : categoryResponse.data?.data ??
              [];

        setBudgets(budgetData);
        setCategories(categoryData);

        if (initialBudgetId) {
          const selected =
            budgetData.find(
              (item: BudgetListItem) =>
                item.id ===
                initialBudgetId,
            );

          if (selected) {
            setSelectedPeriod(
              `${selected.period_year}-${selected.period_month}`,
            );
          }
        }
      } catch (error) {
        console.error(
          "LOAD REVISI DATA ERROR",
          error,
        );

        if (mounted) {
          setBudgets([]);
          setCategories([]);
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
  }, [initialBudgetId]);

  /* ===================================================
     PERIOD OPTIONS
  =================================================== */

  const periodOptions =
    useMemo(() => {
      const map =
        new Map<
          string,
          {
            value: string;
            label: string;
          }
        >();

      budgets
        .filter(
          (item) =>
            item.status ===
            "active",
        )
        .forEach((item) => {
          if (
            !item.period_month ||
            !item.period_year
          ) {
            return;
          }

          const value =
            `${item.period_year}-${item.period_month}`;

          map.set(value, {
            value,
            label: getPeriodLabel(
              item.period_month,
              item.period_year,
            ),
          });
        });

      return Array.from(
        map.values(),
      ).sort((a, b) =>
        b.value.localeCompare(
          a.value,
        ),
      );
    }, [budgets]);

  /* ===================================================
     BUDGET OPTIONS
  =================================================== */

  const budgetOptions =
    useMemo(() => {
      if (!selectedPeriod) {
        return [];
      }

      return budgets
        .filter((item) => {
          const period =
            `${item.period_year}-${item.period_month}`;

          return (
            period ===
              selectedPeriod &&
            item.status ===
              "active"
          );
        })
        .map((item) => ({
          value: item.id,
          label: item.name,
        }));
    }, [
      budgets,
      selectedPeriod,
    ]);

  /* ===================================================
     SELECTED BUDGET
  =================================================== */

  const selectedBudget =
    useMemo(
      () =>
        budgets.find(
          (item) =>
            item.id ===
            selectedBudgetId,
        ) ?? null,
      [
        budgets,
        selectedBudgetId,
      ],
    );

  /* ===================================================
     LOAD SELECTED BUDGET
  =================================================== */

  useEffect(() => {
    if (!selectedBudgetId) {
      setBudget(null);
      setGroups([]);
      setRevisionApprovalPending(false);
      return;
    }

    let mounted = true;

    const loadBudget = async () => {
      setLoading(true);

      try {
        const response =
          await axios.get(
            `/company/accounting/budgets/${selectedBudgetId}`,
          );

        if (!mounted) {
          return;
        }

        const data =
          response.data?.budget ??
          response.data?.data ??
          response.data;

        const rootBudgetId = data?.parent_budget_id || data?.id || selectedBudgetId;
        const existingDraft = budgets.find((item) =>
          item.is_revision === true &&
          item.status === "draft" &&
          item.parent_budget_id === rootBudgetId,
        );
        let editableData = data;
        if (existingDraft) {
          const draftResponse = await axios.get(`/company/accounting/budgets/${existingDraft.id}`);
          editableData = draftResponse.data?.budget ?? draftResponse.data?.data ?? draftResponse.data;
        }

        setBudget(
          data &&
            typeof data ===
              "object"
            ? data
            : null,
        );
        setRevisionApprovalPending(existingDraft?.approval_status === "pending");

        const allItems =
          Array.isArray(
            editableData?.items,
          )
            ? editableData.items
            : Array.isArray(
                editableData?.allocations,
              )
              ? editableData.allocations.flatMap(
                  (
                    allocation: BudgetAllocation,
                  ) =>
                    allocation.items ??
                    [],
                )
              : [];

        const grouped: Record<
          string,
          RevisionGroup
        > = {};

        for (const item of allItems) {
          const categoryId =
            item.expense_category_id;

          if (!categoryId) {
            continue;
          }

          if (!grouped[categoryId]) {
            grouped[categoryId] = {
              category_id:
                categoryId,
              types: [],
            };
          }

          grouped[
            categoryId
          ].types.push({
            id:
              item.id ??
              crypto.randomUUID(),

            expense_type_id:
              item.expense_type_id ??
              "",

            name:
              item.expense_type_name ??
              "-",

            description:
              item.expense_type_description ??
              "",        

            nominal:
              Number(
                item.budget_amount ??
                  0,
              ),

            note:
              item.note ??
              "",
          });
        }

        setGroups(
          Object.values(grouped),
        );
      } catch (error) {
        console.error(
          "LOAD SELECTED BUDGET ERROR",
          error,
        );

        if (mounted) {
          setBudget(null);
          setGroups([]);
          setRevisionApprovalPending(false);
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
  }, [selectedBudgetId, budgets]);

  /* ===================================================
     TOTALS
  =================================================== */

  const totalBudget =
    useMemo(
      () =>
        groups.reduce(
          (total, group) =>
            total +
            group.types.reduce(
              (
                subtotal,
                type,
              ) =>
                subtotal +
                Number(
                  type.nominal ||
                    0,
                ),
              0,
            ),
          0,
        ),
      [groups],
    );

  const lastTotalBudget =
    Number(
      selectedBudget?.total_amount ??
        selectedBudget?.total_budget ??
        selectedBudget?.budget_amount ??
        0,
    );

  const lastRealization =
    Number(
      selectedBudget?.total_realization ??
        selectedBudget?.realization_total ??
        0,
    );

  const lastRemaining =
    lastTotalBudget -
    lastRealization;

  /* ===================================================
     USED CATEGORIES
  =================================================== */

  const usedCategoryIds =
    groups.map(
      (group) =>
        group.category_id,
    );

  /* ===================================================
     CATEGORY DATA
  =================================================== */

  const revisionCategories =
    useMemo<RevisionCategoryData[]>(
      () =>
        groups.map(
          (group) => {
            const category =
              categories.find(
                (item) =>
                  item.id ===
                  group.category_id,
              );

            return {
              categoryId:
                group.category_id,

              categoryName:
                category?.name ??
                "Kategori",
              description:
                category?.description ??
                "",
              items:
                group.types.map(
                  (type) => ({
                    id: type.id,
                    expense_type_id:
                      type.expense_type_id,
                    name: type.name,
                    description:
                      type.description,                    
                    nominal:
                      type.nominal,
                    note: type.note,
                  }),
                ),
            };
          },
        ),
      [
        groups,
        categories,
      ],
    );


  /* ===================================================
    FUND REQUEST REVISION MODE
  =================================================== */

  const isRevisionItem = (
    categoryId: string,
    expenseTypeId: string,
  ) =>
    isFundRequestRevision &&
    categoryId === revisionCategoryId &&
    expenseTypeId === revisionTypeId;

  const revisionCategoriesView =
    useMemo<RevisionCategoryData[]>(
      () =>
        revisionCategories.map(
          (category) => ({
            ...category,

            items:
              category.items.map(
                (item) => {
                  const isTarget =
                    isRevisionItem(
                      category.categoryId,
                      item.expense_type_id,
                    );

                  return {
                    ...item,

                    /*
                    * Jika datang dari Permintaan Dana,
                    * item target diarahkan ke nominal
                    * yang dibutuhkan.
                    */
                    nominal:
                      isFundRequestRevision &&
                      isTarget &&
                      requestedAmount > 0
                        ? Math.max(
                            item.nominal,
                            requestedAmount +
                              Number(
                                remainingBudget,
                              ),
                          )
                        : item.nominal,
                  };
                },
              ),
          }),
        ),
      [
        revisionCategories,
        isFundRequestRevision,
        revisionCategoryId,
        revisionTypeId,
        requestedAmount,
        remainingBudget,
      ],
    );
      

  const editableItemId = useMemo(() => {
    if (!isFundRequestRevision) {
      return undefined;
    }

    const category = revisionCategories.find(
      (item) =>
        item.categoryId === revisionCategoryId,
    );

    const target = category?.items.find(
      (item) =>
        item.expense_type_id ===
        revisionTypeId,
    );

    return target?.id;
  }, [
    isFundRequestRevision,
    revisionCategories,
    revisionCategoryId,
    revisionTypeId,
  ]);

  /* ===================================================
     HANDLERS
  =================================================== */

  const handlePeriodChange = (
    value: string | string[],
  ) => {
    const period =
      Array.isArray(value)
        ? value[0] ?? ""
        : value;

    setSelectedPeriod(period);
    setSelectedBudgetId("");
    setBudget(null);
    setGroups([]);
  };

  const handleBudgetChange = (
    value: string | string[],
  ) => {
    const id =
      Array.isArray(value)
        ? value[0] ?? ""
        : value;

    setSelectedBudgetId(id);

    if (id) {
      const item =
        budgets.find(
          (budgetItem) =>
            budgetItem.id ===
            id,
        );

      if (item) {
        setSelectedPeriod(
          `${item.period_year}-${item.period_month}`,
        );
      }
    }
  };

  const addCategory = async (
    value: string | string[],
  ) => {
    const categoryId =
      Array.isArray(value)
        ? value[0]
        : value;

    if (
      !categoryId ||
      usedCategoryIds.includes(
        categoryId,
      )
    ) {
      return;
    }

    try {
      let types =
        typesMap[categoryId];

      if (!types) {
        const response =
          await axios.get(
            "/company/accounting/expense-types",
            {
              params: {
                expense_category_id:
                  categoryId,
              },
            },
          );

        types =
          response.data?.data ??
          response.data ??
          [];

        setTypesMap(
          (previous) => ({
            ...previous,
            [categoryId]:
              types ?? [],
          }),
        );
      }

    setGroups((previous) => [
      ...previous,
      {
        category_id: categoryId,

        types: (types ?? []).map((type) => ({
          id: crypto.randomUUID(),
          expense_type_id: type.id,
          name: type.name,
          description:
            type.description ??
            "",          
          nominal: 0,
          note: "",
        })),
      },
    ]);

    setShowAddCategory(false);
    } catch (error) {
      console.error(
        "ADD CATEGORY ERROR",
        error,
      );

      setFeedbackIntent("notice");
      setFeedbackDialog({ kind: "error", title: "Jenis pengeluaran gagal dimuat", description: "Daftar jenis untuk kategori ini belum dapat dimuat. Silakan coba lagi." });
    }
  };

  const updateType = (
    categoryId: string,
    itemId: string,
    patch: Partial<{
      nominal: number;
      note: string;
    }>,
  ) => {
    setGroups(
      (previous) =>
        previous.map(
          (group) => {
            if (
              group.category_id !==
              categoryId
            ) {
              return group;
            }

            return {
              ...group,

              types:
                group.types.map(
                  (type) =>
                    type.id ===
                    itemId
                      ? {
                          ...type,
                          ...patch,
                        }
                      : type,
                ),
            };
          },
        ),
    );
  };

  const removeCategory = (
    categoryId: string,
  ) => {
    setGroups(
      (previous) =>
        previous.filter(
          (group) =>
            group.category_id !==
            categoryId,
        ),
    );
  };

  /* ===================================================
     SUBMIT
  =================================================== */

  const requestCancel = () => {
    setFeedbackIntent("cancel");
    setFeedbackDialog({ kind: "warning", title: "Batalkan revisi?", description: "Perubahan revisi yang belum disimpan akan dibuang.", confirmLabel: "Ya, batalkan" });
  };

  const closeFeedback = () => {
    const shouldReturn = feedbackIntent === "success";
    setFeedbackDialog(null);
    if (shouldReturn) router.replace("/dashboard/keuangan/anggaran");
  };

  const confirmFeedback = () => {
    if (feedbackIntent === "cancel") {
      setFeedbackDialog(null);
      router.replace("/dashboard/keuangan/anggaran");
      return;
    }
    closeFeedback();
  };

  const handleSubmit = () => {
    if (
      loading ||
      saving ||
      !selectedBudgetId ||
      revisionApprovalPending
    ) {
      return;
    }

    if (totalBudget <= 0) {
      setFeedbackIntent("notice");
      setFeedbackDialog({ kind: "warning", title: "Rincian revisi belum diisi", description: "Tambahkan nilai pada setidaknya satu jenis anggaran sebelum menyimpan revisi." });
      return;
    }

    setPasswordInput("");
    setOpenModal(true);
  };

  const handleConfirmSave =
    async () => {
      if (
        saving ||
        !passwordInput.trim() ||
        !selectedBudgetId
      ) {
        return;
      }

      const items =
        groups.flatMap(
          (group) =>
            group.types
              .filter(
                (type) =>
                  Number(
                    type.nominal,
                  ) > 0,
              )
              .map((type) => ({
                expense_category_id:
                  group.category_id,

                expense_type_id:
                  type.expense_type_id,

                budget_amount:
                  Number(
                    type.nominal,
                  ),

                note:
                  type.note?.trim() ||
                  null,
              })),
        );

      if (!items.length) {
        setOpenModal(false);
        setFeedbackIntent("notice");
        setFeedbackDialog({ kind: "warning", title: "Rincian revisi belum diisi", description: "Tambahkan nilai pada setidaknya satu jenis anggaran sebelum menyimpan revisi." });
        return;
      }

      setSaving(true);

      try {
        const response =
          await fetch(
            `/api/company/accounting/budgets/${selectedBudgetId}/revise`,
            {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type":
                  "application/json",

                "x-tenant-password":
                  passwordInput.trim(),
              },
              body: JSON.stringify({
                items,
              }),
            },
          );

        if (!response.ok) {
          const message =
            await response.text();

          throw new Error(
            message ||
              "Revisi anggaran gagal.",
          );
        }

        setOpenModal(false);
        setPasswordInput("");
        setFeedbackIntent("success");
        setFeedbackDialog({ kind: "success", title: "Revisi diajukan untuk approval", description: "Anggaran yang sedang aktif tetap berlaku. Versi revisi akan menggantikannya setelah seluruh tahap approval disetujui." });
      } catch (error: any) {
        console.error(
          "SAVE REVISI ANGGARAN ERROR",
          error,
        );

        setOpenModal(false);
        setPasswordInput("");
        setFeedbackIntent("notice");
        setFeedbackDialog({ kind: "error", title: "Revisi gagal disimpan", description: error?.message || "Revisi anggaran belum dapat disimpan. Silakan coba lagi." });
      } finally {
        setSaving(false);
      }
    };

  const closeModal = () => {
    if (saving) {
      return;
    }

    setOpenModal(false);
    setPasswordInput("");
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
        title="Revisi Anggaran"
        subtitle="Pilih periode dan anggaran yang akan direvisi."
        icon={
          <Sparkles size={22} />
        }
        className="mt-6"
        backButton={<ActionButton variant="outline" icon={ArrowLeft} onClick={requestCancel}>Kembali</ActionButton>}
      />

      {/* =================================================
          SELECTOR
      ================================================= */}

      <RevisionBudgetSelector
        selectedPeriod={
          selectedPeriod
        }
        selectedBudgetId={
          selectedBudgetId
        }
        periodOptions={
          periodOptions
        }
        budgetOptions={
          budgetOptions
        }
        onPeriodChange={
          handlePeriodChange
        }
        onBudgetChange={
          handleBudgetChange
        }
        disabled={loading}
      />

      {/* =================================================
          SUMMARY
      ================================================= */}

      {selectedBudget && (
        <RevisionSummary
          totalBudget={
            lastTotalBudget
          }
          totalRealization={
            lastRealization
          }
          remaining={
            lastRemaining
          }
          formatRupiah={
            formatRupiah
          }
        />
      )}

      {/* =================================================
          EDIT AREA
      ================================================= */}

      {selectedBudgetId && (
        <GlassCard className="space-y-5">
          {loading && (
            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-4
                py-8
                text-center
                text-sm
                text-[var(--text-soft)]
              "
            >
              Memuat anggaran...
            </div>
          )}

          {!loading && budget && (
            <>
              {/* =================================================
                  BUDGET NAME
              ================================================= */}
              {selectedBudget && (
                <div className="px-1">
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
                      text-lg
                      font-bold
                      text-[var(--fg)]
                      sm:text-xl
                    "
                  >
                    {selectedBudget.name ||
                      "Periode Anggaran"}
                  </h2>

                  <p
                    className="
                      mt-1
                      text-[10px]
                      text-[var(--text-soft)]
                    "
                  >
                    {getPeriodLabel(
                      selectedBudget.period_month,
                      selectedBudget.period_year,
                    )}
                  </p>
                </div>
              )}

              {/* =================================================
                  CATEGORIES
              ================================================= */}

              <div className="space-y-5 pt-3">
                {revisionCategoriesView.map(
                  (category, index) => (
                    <RevisionCategoryCard
                      key={category.categoryId}
                      category={category}
                      index={index}
                      formatRupiah={formatRupiah}
                      parseNumber={parseNumber}
                      editableItemId={
                        revisionApprovalPending
                          ? "__approval_pending__"
                          : isFundRequestRevision
                          ? editableItemId
                          : undefined
                      }
                      readOnly={revisionApprovalPending}
                      onRemove={() => {
                        if (isFundRequestRevision || revisionApprovalPending) {
                          return;
                        }
                        setPendingCategoryRemovalId(category.categoryId);
                      }}
                      onItemChange={(
                        itemId,
                        patch,
                      ) => {
                        if (isFundRequestRevision) {
                          const target =
                            category.items.find(
                              (item) =>
                                item.id === itemId,
                            );

                          if (
                            !target ||
                            target.expense_type_id !==
                              revisionTypeId
                          ) {
                            return;
                          }
                        }

                        updateType(
                          category.categoryId,
                          itemId,
                          patch,
                        );
                      }}
                    />
                  ),
                )}
              </div>

              {/* =================================================
                  ADD CATEGORY
              ================================================= */}
{!isFundRequestRevision && !revisionApprovalPending && (              
  <div className="pt-3">
    {!showAddCategory ? (
      <div className="flex justify-end">
        <ActionButton
          variant="outline"
          onClick={() =>
            setShowAddCategory(true)
          }
        >
          + Tambah Kategori
        </ActionButton>
      </div>
    ) : (
      <div
        className="
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]/40
          p-4
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            gap-3
            mb-3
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
              Tambah Kategori
            </p>

            <p
              className="
                mt-0.5
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              Pilih kategori pengeluaran yang ingin ditambahkan.
            </p>
          </div>

          <ActionButton
            variant="outline"
            onClick={() =>
              setShowAddCategory(false)
            }
          >
            Batal
          </ActionButton>
        </div>

        <SearchableSelect
          label="Kategori Pengeluaran"
          value=""
          onChange={addCategory}
          options={categories
            .filter(
              (category) =>
                !usedCategoryIds.includes(
                  category.id,
                ),
            )
            .map((category) => ({
              label: category.name,
              value: category.id,
            }))}
        />
      </div>
    )}
  </div>
 )} 
            </>
          )}
        </GlassCard>
      )}

      {/* =================================================
          SAVE
      ================================================= */}

      {revisionApprovalPending && (
        <GlassCard className="border-[var(--warning)]/25 bg-[var(--warning)]/5">
          <p className="text-sm font-semibold text-[var(--fg)]">Revisi sedang menunggu approval</p>
          <p className="mt-1 text-xs text-[var(--text-soft)]">Anggaran aktif tetap berlaku. Draft revisi dikunci sampai keputusan approval selesai.</p>
        </GlassCard>
      )}

      {selectedBudgetId && (
        <StickyActionCard
          showInfo={false}
          actionsClassName="w-full"
          actions={<div className="grid w-full grid-cols-2 gap-3"><ActionButton variant="outline" className="w-full" onClick={requestCancel}>Batal</ActionButton><ActionButton variant="primary" className="w-full" icon={Save} loading={saving} disabled={loading || saving || totalBudget <= 0 || revisionApprovalPending} onClick={handleSubmit}>{revisionApprovalPending ? "Menunggu Approval" : "Ajukan Revisi"}</ActionButton></div>}
        />
      )}

      {/* =================================================
          CONFIRMATION
      ================================================= */}

      <RevisionConfirmModal
        open={openModal}
        saving={saving}
        password={
          passwordInput
        }
        onClose={closeModal}
        onPasswordChange={
          setPasswordInput
        }
        onConfirm={
          handleConfirmSave
        }
      />

      {feedbackDialog && (
        <BudgetActionDialog
          open
          kind={feedbackDialog.kind}
          title={feedbackDialog.title}
          description={feedbackDialog.description}
          confirmLabel={feedbackDialog.confirmLabel}
          onClose={closeFeedback}
          onConfirm={confirmFeedback}
        />
      )}

      {pendingCategoryRemovalId && (
        <BudgetActionDialog
          open
          kind="confirm"
          title="Hapus kategori dari revisi?"
          description="Kategori ini dan nilai revisi pada jenis-jenisnya akan dihapus dari formulir."
          confirmLabel="Hapus Kategori"
          onClose={() => setPendingCategoryRemovalId(null)}
          onConfirm={() => {
            removeCategory(pendingCategoryRemovalId);
            setPendingCategoryRemovalId(null);
          }}
        />
      )}
    </div>
  );
}
