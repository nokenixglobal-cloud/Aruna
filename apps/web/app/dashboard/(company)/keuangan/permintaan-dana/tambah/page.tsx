//=========================================================================
// apps\web\app\dashboard\(company)\keuangan\permintaan-dana\tambah\page.tsx
//=========================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  FileCheck2,
  FilePenLine,
  Send,
  WalletCards,
} from "lucide-react";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import axios from "@/lib/axios";

import BaseModal from "@/components/modals/BaseModal";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import PageHeader from "@/components/ui/common/PageHeader";

import FundRequestBudgetSelector from "../components/FundRequestBudgetSelector";

import FundRequestForm, {
  FundRequestFormValues,
  PaymentMethod,
  TaxTypeOption,
} from "../components/FundRequestForm";

/* =====================================================
   TYPES
===================================================== */

type BudgetItem = {
  id: string;

  expense_category_id: string;
  expense_category_name?: string | null;
  expense_category_description?: string | null;

  expense_type_id: string;
  expense_type_name?: string | null;
  expense_type_description?: string | null;

  budget_amount: number;
  realization_total?: number | null;

  note?: string | null;
};

type BudgetAllocation = {
  id: string;
  name: string;

  company_unit_uuid?: string | null;

  items: BudgetItem[];
};

type Budget = {
  id: string;
  name: string;

  period_year: number;
  period_month: number;

  status: string;

  total_budget: number;

  allocations: BudgetAllocation[];
};

type ExistingFundRequest = {
  budget_item_id?: string | null;
  amount?: number | string | null;
  tax_amount?: number | string | null;
  status?: string | null;
};

type CategoryOption = {
  id: string;
  name: string;
  description?: string | null;
};

type TypeOption = {
  id: string;
  name: string;
  description?: string | null;
};

type ApprovalLimit = {
  id: string;
  role_id: string;
  role_name: string;
  jabatan_level?: number | null;
  nominal: number;
  keterangan?: string | null;
  is_active: boolean;
};

/* =====================================================
   API RESPONSE
===================================================== */

type ApiResponse<T> = {
  data?: T;
};

/* =====================================================
   TYPE GUARDS
===================================================== */

const isBudget = (
  value: unknown,
): value is Budget => {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const item =
    value as Partial<Budget>;

  return (
    typeof item.id === "string" &&
    Array.isArray(
      item.allocations,
    )
  );
};

const isBudgetArray = (
  value: unknown,
): value is Budget[] => {
  return (
    Array.isArray(value) &&
    value.every(isBudget)
  );
};

const isTaxType = (
  value: unknown,
): value is TaxTypeOption => {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const item =
    value as Partial<TaxTypeOption>;

  return (
    typeof item.id === "string" &&
    typeof item.code === "string" &&
    (
      item.category === "PPN" ||
      item.category === "PPh"
    ) &&
    typeof item.type === "string" &&
    (
      typeof item.rate === "number" ||
      typeof item.rate === "string"
    ) &&
    typeof item.name === "string"
  );
};

const isTaxTypeArray = (
  value: unknown,
): value is TaxTypeOption[] => {
  return (
    Array.isArray(value) &&
    value.every(isTaxType)
  );
};

/* =====================================================
   FORM DEFAULT
===================================================== */

const DEFAULT_FORM: FundRequestFormValues = {
  amount: 0,
  needed_date: (() => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  })(),

  description: "",
  invoice_number: "",

  receiver_name: "",
  receiver_phone: "",

  payment_method:
    "transfer" as PaymentMethod,

  bank_name: "",
  bank_account: "",
  bank_account_name: "",

  attachment: null,

  /* =================================================
     TAX
  ================================================= */

  use_tax: false,
  tax_type_id: "",
  tax_rate: 0,
  tax_amount: 0,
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

const formatPeriod = (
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

export default function TambahPermintaanDanaPage() {
  const router = useRouter();

  const searchParams =
    useSearchParams();

  /* ===================================================
     DEEP LINK
  =================================================== */

  const initialBudgetId =
    searchParams.get("budget") ?? "";

  const initialItemId =
    searchParams.get("item") ?? "";

  /* ===================================================
     STATE — DATA
  =================================================== */

  const [budgets, setBudgets] =
    useState<Budget[]>([]);
  const [existingRequests, setExistingRequests] = useState<ExistingFundRequest[]>([]);

  const [
    approvalLimits,
    setApprovalLimits,
  ] = useState<ApprovalLimit[]>([]);

  const [
    taxTypes,
    setTaxTypes,
  ] = useState<TaxTypeOption[]>([]);

  const [
    loadingApprovalLimits,
    setLoadingApprovalLimits,
  ] = useState(true);

  const [
    loadingTaxTypes,
    setLoadingTaxTypes,
  ] = useState(true);

  const [
    loadingBudgets,
    setLoadingBudgets,
  ] = useState(true);

  const [
    loadingBudgetDetail,
    setLoadingBudgetDetail,
  ] = useState(false);

  /* ===================================================
     STATE — SELECTION
  =================================================== */

  const [
    selectedBudgetId,
    setSelectedBudgetId,
  ] = useState(
    initialBudgetId,
  );

  const [
    selectedAllocationId,
    setSelectedAllocationId,
  ] = useState("");

  const [
    selectedCategoryId,
    setSelectedCategoryId,
  ] = useState("");

  const [
    selectedTypeId,
    setSelectedTypeId,
  ] = useState("");

  const [
    selectedBudget,
    setSelectedBudget,
  ] = useState<Budget | null>(
    null,
  );

  /* ===================================================
     STATE — FORM
  =================================================== */

  const [form, setForm] =
    useState<FundRequestFormValues>(
      DEFAULT_FORM,
    );

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  /* ===================================================
     STATE — UI
  =================================================== */

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const [dialog, setDialog] = useState<"confirm" | "notice" | null>(null);
  const [confirmAction, setConfirmAction] = useState<"submit" | "revision">("submit");
  const [revisionTarget, setRevisionTarget] = useState<string | null>(null);
  const [dialogTitle, setDialogTitle] = useState("");
  const [dialogMessage, setDialogMessage] = useState("");
  const [redirectAfterNotice, setRedirectAfterNotice] = useState<string | null>(null);

  const showNotice = (message: string, title = "Periksa pengajuan") => {
    setDialogTitle(title);
    setDialogMessage(message);
    setDialog("notice");
  };

  /* ===================================================
     LOAD BUDGETS
  =================================================== */

  useEffect(() => {
    let mounted = true;

    const loadBudgets = async () => {
      setLoadingBudgets(true);
      setErrorMessage("");

      try {
        const response =
          await axios.get<
            Budget[] |
            ApiResponse<Budget[]>
          >(
            "/company/accounting/budgets",
          );

        if (!mounted) {
          return;
        }

        const responseData =
          response.data;

        let data: Budget[] = [];

        if (
          isBudgetArray(
            responseData,
          )
        ) {
          data =
            responseData;
        } else if (
          responseData &&
          typeof responseData ===
            "object" &&
          "data" in responseData &&
          isBudgetArray(
            responseData.data,
          )
        ) {
          data =
            responseData.data;
        }

        setBudgets(
          data.filter(
            (budget) =>
              budget.status ===
              "active",
          ),
        );
      } catch (error) {
        console.error(
          "LOAD FUND REQUEST BUDGETS ERROR",
          error,
        );

        if (mounted) {
          setBudgets([]);

          setErrorMessage(
            "Gagal memuat data anggaran.",
          );
        }
      } finally {
        if (mounted) {
          setLoadingBudgets(false);
        }
      }
    };

    loadBudgets();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    axios.get("/company/accounting/fund-requests")
      .then(({ data }) => {
        const rows = Array.isArray(data) ? data : data?.data ?? [];
        if (mounted) setExistingRequests(rows);
      })
      .catch((error) => console.warn("LOAD FUND REQUEST COMMITMENTS ERROR", error));
    return () => { mounted = false; };
  }, []);

  /* ===================================================
     LOAD APPROVAL LIMITS
  =================================================== */

  useEffect(() => {
    let mounted = true;

    const loadApprovalLimits =
      async () => {
        setLoadingApprovalLimits(
          true,
        );

        try {
          const response =
            await axios.get<
              ApprovalLimit[] |
              ApiResponse<ApprovalLimit[]>
            >(
              "/company/accounting/limit-approval",
            );

          if (!mounted) {
            return;
          }

          const responseData =
            response.data;

          let data:
            ApprovalLimit[] = [];

          if (
            Array.isArray(
              responseData,
            )
          ) {
            data =
              responseData;
          } else if (
            responseData &&
            typeof responseData ===
              "object" &&
            "data" in responseData &&
            Array.isArray(
              responseData.data,
            )
          ) {
            data =
              responseData.data;
          }

          setApprovalLimits(
            data
              .filter(
                (item) =>
                  item.is_active ===
                    true &&
                  item.role_id &&
                  item.role_name,
              )
              .sort(
                (a, b) => Number(a.nominal) - Number(b.nominal),
              ),
          );
        } catch (error) {
          console.error(
            "LOAD APPROVAL LIMITS ERROR",
            error,
          );

          if (mounted) {
            setApprovalLimits([]);
          }
        } finally {
          if (mounted) {
            setLoadingApprovalLimits(
              false,
            );
          }
        }
      };

    loadApprovalLimits();

    return () => {
      mounted = false;
    };
  }, []);

  /* ===================================================
     LOAD TAX TYPES
  =================================================== */

  useEffect(() => {
    let mounted = true;

    const loadTaxTypes = async () => {
      setLoadingTaxTypes(true);

      try {
        const response =
          await axios.get<
            TaxTypeOption[] |
            ApiResponse<TaxTypeOption[]>
          >(
            "/company/accounting/tax-types",
          );

        if (!mounted) {
          return;
        }

        const responseData =
          response.data;

        let data:
          TaxTypeOption[] = [];

        if (
          isTaxTypeArray(
            responseData,
          )
        ) {
          data =
            responseData;
        } else if (
          responseData &&
          typeof responseData ===
            "object" &&
          "data" in responseData &&
          isTaxTypeArray(
            responseData.data,
          )
        ) {
          data =
            responseData.data;
        }

        setTaxTypes(
          data
            .filter(
              (item) =>
                item.isActive ===
                true && item.category === "PPN",
            )
            .sort(
              (a, b) => {
                if (
                  a.category !==
                  b.category
                ) {
                  return a.category.localeCompare(
                    b.category,
                  );
                }

                return (
                  Number(a.rate) -
                  Number(b.rate)
                );
              },
            ),
        );
      } catch (error) {
        console.error(
          "LOAD TAX TYPES ERROR",
          error,
        );

        if (mounted) {
          setTaxTypes([]);
        }
      } finally {
        if (mounted) {
          setLoadingTaxTypes(false);
        }
      }
    };

    loadTaxTypes();

    return () => {
      mounted = false;
    };
  }, []);

  /* ===================================================
     LOAD SELECTED BUDGET DETAIL
  =================================================== */

  useEffect(() => {
    if (!selectedBudgetId) {
      setSelectedBudget(null);
      setSelectedAllocationId("");
      setSelectedCategoryId("");
      setSelectedTypeId("");

      return;
    }

    let mounted = true;

    const loadBudgetDetail =
      async () => {
        setLoadingBudgetDetail(
          true,
        );
        setErrorMessage("");

        try {
          const response =
            await axios.get<
              Budget |
              ApiResponse<Budget>
            >(
              `/company/accounting/budgets/${selectedBudgetId}`,
            );

          if (!mounted) {
            return;
          }

          const responseData =
            response.data;

          let data:
            | Budget
            | null = null;

          if (
            isBudget(
              responseData,
            )
          ) {
            data =
              responseData;
          } else if (
            responseData &&
            typeof responseData ===
              "object" &&
            "data" in responseData &&
            isBudget(
              responseData.data,
            )
          ) {
            data =
              responseData.data;
          }

          setSelectedBudget(
            data,
          );

          if (
            initialItemId &&
            data
          ) {
            const allocations =
              Array.isArray(
                data.allocations,
              )
                ? data.allocations
                : [];

            let foundAllocation:
              | BudgetAllocation
              | null = null;

            let foundItem:
              | BudgetItem
              | null = null;

            for (
              const allocation of
                allocations
            ) {
              const item =
                allocation.items.find(
                  (
                    candidate: BudgetItem,
                  ) =>
                    candidate.id ===
                    initialItemId,
                );

              if (item) {
                foundAllocation =
                  allocation;

                foundItem =
                  item;

                break;
              }
            }

            if (
              foundAllocation &&
              foundItem
            ) {
              setSelectedAllocationId(
                foundAllocation.id,
              );

              setSelectedCategoryId(
                foundItem.expense_category_id ??
                  "",
              );

              setSelectedTypeId(
                foundItem.expense_type_id ??
                  "",
              );
            }
          }
        } catch (error) {
          console.error(
            "LOAD SELECTED BUDGET ERROR",
            error,
          );

          if (mounted) {
            setSelectedBudget(
              null,
            );

            setErrorMessage(
              "Gagal memuat detail anggaran.",
            );
          }
        } finally {
          if (mounted) {
            setLoadingBudgetDetail(
              false,
            );
          }
        }
      };

    loadBudgetDetail();

    return () => {
      mounted = false;
    };
  }, [
    selectedBudgetId,
    initialItemId,
  ]);

  /* ===================================================
     SELECTED ALLOCATION
  =================================================== */

  const selectedAllocation =
    useMemo(
      () => {
        if (
          !selectedBudget ||
          !selectedAllocationId
        ) {
          return null;
        }

        return (
          selectedBudget.allocations.find(
            (
              allocation: BudgetAllocation,
            ) =>
              allocation.id ===
              selectedAllocationId,
          ) ?? null
        );
      },
      [
        selectedBudget,
        selectedAllocationId,
      ],
    );

  /* ===================================================
     CATEGORY OPTIONS
  =================================================== */

  const categoryOptions =
    useMemo<CategoryOption[]>(
      () => {
        if (
          !selectedAllocation
        ) {
          return [];
        }

        const map =
          new Map<
            string,
            CategoryOption
          >();

        for (
          const item of
            selectedAllocation.items
        ) {
          if (
            !item.expense_category_id
          ) {
            continue;
          }

          if (
            !map.has(
              item.expense_category_id,
            )
          ) {
            map.set(
              item.expense_category_id,
              {
                id:
                  item.expense_category_id,

                name:
                  item.expense_category_name ??
                  "-",

                description:
                  item.expense_category_description ??
                  "",
              },
            );
          }
        }

        return Array.from(
          map.values(),
        ).sort(
          (
            a,
            b,
          ) =>
            a.name.localeCompare(
              b.name,
              "id",
            ),
        );
      },
      [selectedAllocation],
    );

  /* ===================================================
     TYPE OPTIONS
  =================================================== */

  const typeOptions =
    useMemo<TypeOption[]>(
      () => {
        if (
          !selectedAllocation ||
          !selectedCategoryId
        ) {
          return [];
        }

        const map =
          new Map<
            string,
            TypeOption
          >();

        for (
          const item of
            selectedAllocation.items
        ) {
          if (
            item.expense_category_id !==
              selectedCategoryId ||
            !item.expense_type_id
          ) {
            continue;
          }

          if (
            !map.has(
              item.expense_type_id,
            )
          ) {
            map.set(
              item.expense_type_id,
              {
                id:
                  item.expense_type_id,

                name:
                  item.expense_type_name ??
                  "-",

                description:
                  item.expense_type_description ??
                  "",
              },
            );
          }
        }

        return Array.from(
          map.values(),
        ).sort(
          (
            a,
            b,
          ) =>
            a.name.localeCompare(
              b.name,
              "id",
            ),
        );
      },
      [
        selectedAllocation,
        selectedCategoryId,
      ],
    );

  /* ===================================================
     SELECTED BUDGET ITEM
  =================================================== */

  const selectedBudgetItem =
    useMemo(
      () => {
        if (
          !selectedAllocation ||
          !selectedCategoryId ||
          !selectedTypeId
        ) {
          return null;
        }

        return (
          selectedAllocation.items.find(
            (
              item: BudgetItem,
            ) =>
              item.expense_category_id ===
                selectedCategoryId &&
              item.expense_type_id ===
                selectedTypeId,
          ) ?? null
        );
      },
      [
        selectedAllocation,
        selectedCategoryId,
        selectedTypeId,
      ],
    );

  /* ===================================================
     BUDGET LIMIT
  =================================================== */

  const budgetAmount =
    Number(
      selectedBudgetItem?.budget_amount ??
        0,
    );

  const realization =
    Number(
      selectedBudgetItem?.realization_total ??
        0,
    );

  const remainingBudget =
    Math.max(
      budgetAmount -
        realization -
        existingRequests
          .filter((item) => item.budget_item_id === selectedBudgetItem?.id && ["pending", "approved"].includes(String(item.status)))
          .reduce((sum, item) => sum + Number(item.amount ?? 0) + Number(item.tax_amount ?? 0), 0),
      0,
    );

  /* ===================================================
     TAX SUMMARY
  =================================================== */

  const selectedTaxType =
    useMemo(
      () =>
        taxTypes.find(
          (item) =>
            item.id ===
            form.tax_type_id,
        ) ?? null,
      [
        taxTypes,
        form.tax_type_id,
      ],
    );

  const calculatedTaxAmount =
    useMemo(() => {
      if (
        !form.use_tax ||
        !selectedTaxType ||
        form.amount <= 0
      ) {
        return 0;
      }

      return Math.round(
        (Number(form.amount) *
          Number(
            selectedTaxType.rate,
          )) /
          100,
      );
    }, [
      form.amount,
      form.use_tax,
      selectedTaxType,
    ]);

  const totalSubmissionAmount =
    useMemo(
      () =>
        Number(form.amount ?? 0) +
        Number(
          calculatedTaxAmount ?? 0,
        ),
      [
        form.amount,
        calculatedTaxAmount,
      ],
    );

  /* ===================================================
     FORM VISIBILITY
  =================================================== */

  const canShowForm =
    Boolean(
      selectedBudgetId &&
        selectedAllocationId &&
        selectedCategoryId &&
        selectedTypeId &&
        selectedBudgetItem,
    );

  /* ===================================================
     REQUIRED APPROVAL
  =================================================== */

  const requiredApprovalJabatan =
    useMemo(() => {
      const amount =
        Number(
          totalSubmissionAmount ??
            0,
        );

      if (
        amount <= 0 ||
        approvalLimits.length === 0
      ) {
        return null;
      }

      const eligibleLimit = [...approvalLimits]
        .sort((a, b) => Number(a.nominal) - Number(b.nominal))
        .find((limit) => amount <= Number(limit.nominal));

      return eligibleLimit
        ? { id: eligibleLimit.role_id, name: eligibleLimit.role_name }
        : null;
    }, [
      totalSubmissionAmount,
      approvalLimits,
    ]);

  const exceedsBudget =
    totalSubmissionAmount > remainingBudget;

  const canSubmitRequest =
    canShowForm &&
    !submitting &&
    !loadingApprovalLimits &&
    form.amount > 0 &&
    totalSubmissionAmount <= remainingBudget &&
    approvalLimits.some(
      (limit) =>
        limit.is_active &&
        Number(limit.nominal) >= totalSubmissionAmount,
    ) &&
    Boolean(form.needed_date) &&
    Boolean(form.receiver_name.trim()) &&
    (!form.use_tax ||
      (!loadingTaxTypes && taxTypes.length > 0 && Boolean(selectedTaxType))) &&
    (form.payment_method !== "transfer" ||
      Boolean(
        form.bank_name.trim() &&
          form.bank_account.trim() &&
          form.bank_account_name.trim(),
      )) &&
    (!form.attachment ||
      (form.attachment.size <= 10 * 1024 * 1024 &&
        [
          "application/pdf",
          "image/jpeg",
          "image/png",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ].includes(form.attachment.type)));

  /* ===================================================
     SELECTION HANDLERS
  =================================================== */

  const handleBudgetChange = (
    value:
      | string
      | string[],
  ) => {
    const id =
      Array.isArray(value)
        ? value[0] ?? ""
        : value;

    setSelectedBudgetId(
      id,
    );

    setSelectedAllocationId(
      "",
    );

    setSelectedCategoryId(
      "",
    );

    setSelectedTypeId(
      "",
    );

    setForm(
      DEFAULT_FORM,
    );
  };

  const handleAllocationChange = (
    value:
      | string
      | string[],
  ) => {
    const id =
      Array.isArray(value)
        ? value[0] ?? ""
        : value;

    setSelectedAllocationId(
      id,
    );

    setSelectedCategoryId(
      "",
    );

    setSelectedTypeId(
      "",
    );

    setForm(
      DEFAULT_FORM,
    );
  };

  const handleCategoryChange = (
    value:
      | string
      | string[],
  ) => {
    const id =
      Array.isArray(value)
        ? value[0] ?? ""
        : value;

    setSelectedCategoryId(
      id,
    );

    setSelectedTypeId(
      "",
    );

    setForm(
      (previous) => ({
        ...previous,
        amount: 0,
        tax_amount: 0,
      }),
    );
  };

  const handleTypeChange = (
    value:
      | string
      | string[],
  ) => {
    const id =
      Array.isArray(value)
        ? value[0] ?? ""
        : value;

    setSelectedTypeId(
      id,
    );

    setForm(
      (previous) => ({
        ...previous,
        amount: 0,
        tax_amount: 0,
      }),
    );
  };

  /* ===================================================
     VALIDATION
  =================================================== */

  const validate = () => {
    if (!selectedBudgetId) {
      showNotice(
        "Silakan pilih anggaran.",
      );

      return false;
    }

    if (!selectedAllocationId) {
      showNotice(
        "Silakan pilih alokasi anggaran.",
      );

      return false;
    }

    if (!selectedCategoryId) {
      showNotice(
        "Silakan pilih kategori pengeluaran.",
      );

      return false;
    }

    if (!selectedTypeId) {
      showNotice(
        "Silakan pilih type pengeluaran.",
      );

      return false;
    }

    if (!form.needed_date) {
      showNotice("Silakan pilih tanggal kebutuhan dana.");
      return false;
    }

    if (!selectedBudgetItem) {
      showNotice(
        "Item anggaran tidak ditemukan.",
      );

      return false;
    }

    if (
      form.amount <= 0
    ) {
      showNotice(
        "Silakan masukkan nominal pengajuan.",
      );

      return false;
    }

    /*
     * Pagu dibandingkan dengan nilai
     * dasar pengajuan, bukan nilai pajak.
     */
    if (
      totalSubmissionAmount >
      remainingBudget
    ) {
      showNotice(
        `Nominal pengajuan melebihi sisa pagu item. Sisa pagu: ${formatRupiah(
          remainingBudget,
        )}.`,
      );

      return false;
    }

    /* =================================================
       TAX
    ================================================= */

    if (
      form.use_tax &&
      taxTypes.length === 0
    ) {
      showNotice(
        "Data jenis pajak belum tersedia.",
      );

      return false;
    }

    if (
      form.use_tax &&
      !form.tax_type_id
    ) {
      showNotice(
        "Silakan pilih jenis pajak.",
      );

      return false;
    }

    if (
      form.use_tax &&
      !selectedTaxType
    ) {
      showNotice(
        "Jenis pajak yang dipilih tidak ditemukan.",
      );

      return false;
    }

    if (form.attachment && form.attachment.size > 10 * 1024 * 1024) {
      showNotice("Ukuran dokumen maksimal 10 MB.");
      return false;
    }

    if (form.attachment && !["application/pdf", "image/jpeg", "image/png", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(form.attachment.type)) {
      showNotice("Format dokumen harus PDF, JPG, PNG, DOC, atau DOCX.");
      return false;
    }

    if (
      !form.receiver_name.trim()
    ) {
      showNotice(
        "Silakan isi nama penerima dana.",
      );

      return false;
    }

    if (
      form.payment_method ===
        "transfer" &&
      !form.bank_account.trim()
    ) {
      showNotice(
        "Silakan isi nomor rekening tujuan.",
      );

      return false;
    }

    if (
      form.payment_method ===
        "transfer" &&
      !form.bank_name.trim()
    ) {
      showNotice(
        "Silakan isi nama bank.",
      );

      return false;
    }

    if (
      form.payment_method ===
        "transfer" &&
      !form.bank_account_name.trim()
    ) {
      showNotice(
        "Silakan isi nama pemilik rekening.",
      );

      return false;
    }

    return true;
  };

  /* ===================================================
     SUBMIT
  =================================================== */

  const submitRequest =
    async () => {
      if (
        submitting ||
        !validate()
      ) {
        return;
      }

      if (
        !selectedBudgetItem
      ) {
        return;
      }

      setSubmitting(true);

      try {
        const formData =
          new FormData();

        /* =============================================
           BUDGET
        ============================================= */

        formData.append(
          "budget_id",
          selectedBudgetId,
        );

        formData.append(
          "budget_item_id",
          selectedBudgetItem.id,
        );

        /* =============================================
           AMOUNT
        ============================================= */

        formData.append(
          "amount",
          String(
            form.amount,
          ),
        );

        formData.append(
          "needed_date",
          form.needed_date,
        );

        /* =============================================
           TAX
        ============================================= */

        if (
          form.use_tax &&
          selectedTaxType
        ) {
          formData.append(
            "tax_type_id",
            selectedTaxType.id,
          );

          formData.append(
            "tax_rate",
            String(
              selectedTaxType.rate,
            ),
          );

          formData.append(
            "tax_amount",
            String(
              calculatedTaxAmount,
            ),
          );
        } else {
          formData.append(
            "tax_rate",
            "0",
          );

          formData.append(
            "tax_amount",
            "0",
          );
        }

        /* =============================================
           DESCRIPTION
        ============================================= */

        formData.append(
          "description",
          form.description.trim(),
        );

        formData.append(
          "invoice_number",
          form.invoice_number.trim(),
        );

        /* =============================================
           RECEIVER
        ============================================= */

        formData.append(
          "receiver_name",
          form.receiver_name.trim(),
        );

        formData.append(
          "receiver_phone",
          form.receiver_phone.trim(),
        );

        /* =============================================
           PAYMENT
        ============================================= */

        formData.append(
          "payment_method",
          form.payment_method,
        );

        formData.append(
          "bank_name",
          form.bank_name.trim(),
        );

        formData.append(
          "bank_account",
          form.bank_account.trim(),
        );

        formData.append(
          "bank_account_name",
          form.bank_account_name.trim(),
        );

        /* =============================================
           ATTACHMENT
        ============================================= */

        if (
          form.attachment
        ) {
          formData.append(
            "attachment",
            form.attachment,
          );
        }

        const response =
          await axios.post<{
            id?: string;
            approval_required?: boolean;

            data?: {
              id?: string;
              approval_required?: boolean;
            };
          }>(
            "/company/accounting/fund-requests",
            formData,
            {
              headers: {
                "Content-Type":
                  "multipart/form-data",
              },
            },
          );

        const createdId =
          response.data?.id ??
          response.data?.data
            ?.id;
        const created = response.data?.data ?? response.data;
        const approvalRequired = created?.approval_required !== false;

        if (
          createdId
        ) {
          setRedirectAfterNotice(`/dashboard/keuangan/permintaan-dana/${createdId}`);
        } else {
          setRedirectAfterNotice("/dashboard/keuangan/permintaan-dana");
        }
        setDialogTitle(approvalRequired ? "Pengajuan Terkirim" : "Permintaan Diproses");
        setDialogMessage(approvalRequired
          ? "Permintaan dana disimpan dan diteruskan ke Approval Center untuk ditinjau."
          : "Approval tidak diaktifkan untuk menu ini. Permintaan dana langsung diproses dan disetujui.");
        setDialog("notice");
      } catch (error) {
        console.error(
          "CREATE FUND REQUEST ERROR",
          error,
        );

        const message =
          (
            error as {
              response?: {
                data?: {
                  message?:
                    | string
                    | string[];
                };
              };
            }
          )?.response?.data
            ?.message;

        const errorText =
          Array.isArray(
            message,
          )
            ? message.join(
                ", ",
              )
            : message;

        setRedirectAfterNotice(null);
        showNotice(errorText || "Gagal mengajukan permintaan dana.", "Pengajuan Gagal");
      } finally {
        setSubmitting(
          false,
        );
      }
    };

  const handleSubmit = () => {
    if (submitting || !validate()) return;
    setConfirmAction("submit");
    setDialogTitle("Kirim Permintaan Dana?");
    setDialogMessage(`Pengajuan sebesar ${formatRupiah(totalSubmissionAmount)} akan dikirim ke Approval Center.`);
    setDialog("confirm");
  };

  const handleCancel = () => {
    if (submitting) return;
    router.back();
  };

  const handleConfirmAction = () => {
    if (confirmAction === "submit") {
      void submitRequest();
      return;
    }

    setDialog(null);
    if (revisionTarget) router.push(revisionTarget);
  };

  /* ===================================================
     AJUKAN REVISI ANGGARAN
  =================================================== */

  const handleRequestBudgetRevision =
    () => {
      if (
        !selectedBudgetId ||
        !selectedAllocationId ||
        !selectedCategoryId ||
        !selectedTypeId ||
        !selectedBudgetItem
      ) {
        return;
      }

      const params =
        new URLSearchParams({
          budgetId:
            selectedBudgetId,

          source:
            "fund-request",

          allocationId:
            selectedAllocationId,

          categoryId:
            selectedCategoryId,

          typeId:
            selectedTypeId,

          requestedAmount:
            String(
              form.amount,
            ),

          remainingBudget:
            String(
              remainingBudget,
            ),
        });

      setRevisionTarget(`/dashboard/keuangan/anggaran/revisi?${params.toString()}`);
      setConfirmAction("revision");
      setDialogTitle("Ajukan Revisi Anggaran?");
      setDialogMessage("Anda akan beralih ke formulir revisi untuk menyesuaikan pagu item anggaran sebelum permintaan dana diajukan.");
      setDialog("confirm");
    };

  /* ===================================================
     OPTIONS
  =================================================== */

  const budgetOptions =
    budgets.map(
      (
        budget: Budget,
      ) => ({
        value:
          budget.id,

        label:
          `${budget.name} — ${formatPeriod(
            budget.period_month,
            budget.period_year,
          )}`,
      }),
    );

  const allocationOptions =
    (
      selectedBudget?.allocations ??
      []
    ).map(
      (
        allocation: BudgetAllocation,
      ) => ({
        value:
          allocation.id,

        label:
          allocation.name,
      }),
    );

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <>
    <div
      className="
        space-y-6
        px-2
        pb-10
        text-[var(--fg)]
      "
    >
      <PageHeader
        title="Ajukan Permintaan Dana"
        subtitle="Pilih pos anggaran, lengkapi kebutuhan, lalu kirim ke Approval Center."
        icon={<Banknote size={23} />}
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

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
          title="Status"
          value={
            canShowForm
              ? "Siap Diajukan"
              : "Pilih Anggaran"
          }
          icon={
            canShowForm
              ? CheckCircle2
              : FileCheck2
          }
          accent={
            canShowForm
              ? "emerald"
              : "cyan"
          }
        />

        <SummaryCard
          title="Total Pengajuan"
          value={formatRupiah(
            totalSubmissionAmount,
          )}
          icon={Banknote}
          accent="blue"
        />

        <SummaryCard
          title="Sisa Pagu Item"
          value={formatRupiah(
            remainingBudget,
          )}
          icon={WalletCards}
          accent={
            remainingBudget > 0
              ? "emerald"
              : "red"
          }
        />
      </div>

      {/* =================================================
          ERROR
      ================================================= */}

      {errorMessage && (
        <div
          className="
            rounded-2xl
            border
            border-[var(--danger)]/25
            bg-[var(--danger)]/5
            px-4
            py-3
          "
        >
          <p
            className="
              text-sm
              font-semibold
              text-[var(--danger)]
            "
          >
            {errorMessage}
          </p>
        </div>
      )}

      {/* =================================================
          CARD 01 — POS ANGGARAN
      ================================================= */}

      <FundRequestBudgetSelector
        budgets={budgets}
        budgetId={selectedBudgetId}
        allocationId={
          selectedAllocationId
        }
        categoryId={
          selectedCategoryId
        }
        typeId={
          selectedTypeId
        }
        loadingBudgets={
          loadingBudgets
        }
        loadingBudgetDetail={
          loadingBudgetDetail
        }
        onBudgetChange={
          handleBudgetChange
        }
        onAllocationChange={
          handleAllocationChange
        }
        onCategoryChange={
          handleCategoryChange
        }
        onTypeChange={
          handleTypeChange
        }
      />

      {/* =================================================
          CARD 02 — FORM KEBUTUHAN
      ================================================= */}

      {canShowForm && (
        <div
          className="
            w-full
            animate-in
            fade-in
            slide-in-from-bottom-2
            duration-300
          "
        >
          <FundRequestForm
            value={form}
            onChange={setForm}
            maxAmount={
              remainingBudget
            }
            expenseTypeName={
              selectedBudgetItem
                ?.expense_type_name ??
              "-"
            }
            approvalLimits={
              approvalLimits
            }
            requiredApprovalJabatan={
              requiredApprovalJabatan
            }
            loadingApprovalLimits={
              loadingApprovalLimits
            }
            taxTypes={
              taxTypes
            }
            loadingTaxTypes={
              loadingTaxTypes
            }
          />
        </div>
      )}

      <StickyActionCard
        icon={<Banknote size={18} />}
        title="Ajukan Permintaan Dana"
        description="Tombol pengajuan aktif setelah data wajib, sisa pagu, dan limit persetujuan terpenuhi."
        actionsClassName="w-full"
        actions={
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
            <ActionButton
              variant="outline"
              className="w-full sm:w-auto"
              disabled={submitting}
              onClick={handleCancel}
            >
              Batal
            </ActionButton>
            {canShowForm && exceedsBudget ? (
              <ActionButton
                variant="outline"
                icon={FilePenLine}
                className="w-full sm:w-auto"
                disabled={submitting}
                onClick={handleRequestBudgetRevision}
              >
                Ajukan Revisi Anggaran
              </ActionButton>
            ) : (
              <ActionButton
                variant="primary"
                icon={Send}
                className="w-full sm:w-auto"
                loading={submitting}
                disabled={!canSubmitRequest}
                onClick={handleSubmit}
              >
                Kirim Pengajuan
              </ActionButton>
            )}
          </div>
        }
      />
    </div>
      <BaseModal
        open={dialog === "confirm"}
        onClose={() => {
          if (!submitting) setDialog(null);
        }}
        title={dialogTitle}
        subtitle={confirmAction === "submit" ? formatRupiah(totalSubmissionAmount) : undefined}
        icon={confirmAction === "submit" ? <Send size={18} /> : <FileCheck2 size={18} />}
        size="sm"
        role="alertdialog"
        footer={<div className="flex w-full justify-end gap-2"><ActionButton variant="outline" disabled={submitting} onClick={() => setDialog(null)}>{confirmAction === "submit" ? "Periksa Lagi" : "Tetap di Form"}</ActionButton><ActionButton variant="primary" loading={submitting} disabled={submitting} onClick={handleConfirmAction}>{confirmAction === "submit" ? "Kirim Pengajuan" : "Lanjut ke Revisi"}</ActionButton></div>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{dialogMessage}</p>
      </BaseModal>
      <BaseModal
        open={dialog === "notice"}
        onClose={() => {
          setDialog(null);
          if (redirectAfterNotice) router.replace(redirectAfterNotice);
        }}
        title={dialogTitle}
        icon={<FileCheck2 size={18} />}
        size="sm"
        footer={<ActionButton variant="primary" onClick={() => {
          setDialog(null);
          if (redirectAfterNotice) router.replace(redirectAfterNotice);
        }}>Mengerti</ActionButton>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{dialogMessage}</p>
      </BaseModal>
    </>
  );
}
