//===================================================================
// apps\web\app\dashboard\(company)\keuangan\pengeluaran\hooks\useExpenseForm.ts
//===================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import axios from "@/lib/axios";

import type {
  ApprovedFundRequest,
  ExpenseSourceMode,
} from "../components/ExpenseRequestSelector";

import type {
  ExpenseFormValues,
  ExpenseSelectOption,
} from "../components/ExpenseForm";

/* =====================================================
   TYPES
===================================================== */

type CashAccount = {
  id: string;
  account_name?: string | null;
  accountName?: string | null;
  name?: string | null;
  is_active?: boolean;
  isActive?: boolean;
};

type PaymentMethod = {
  id?: string;
  code: string;
  name: string;
};

export type BudgetItem = {
  id?: string;

  expense_category_id?: string | null;
  expense_category_name?: string | null;

  expense_type_id?: string | null;
  expense_type_name?: string | null;

  budget_amount?: number | null;
  realization_total?: number | null;

  note?: string | null;
};

export type BudgetAllocation = {
  id: string;
  name: string;

  items?: BudgetItem[];
};

export type Budget = {
  id: string;

  status?: string;

  allocations?: BudgetAllocation[];
};

/* =====================================================
   DEFAULT FORM
===================================================== */

const createDefaultForm =
  (): ExpenseFormValues => ({
    date: (() => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const day = String(today.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    })(),

    cash_account_id: "",

    payment_method_code: "",

    description: "",

    reference_no: "",

    amount: 0,

    payment_proof: null,
  });

/* =====================================================
   HELPERS
===================================================== */

const extractArray = <T>(
  value: unknown,
): T[] => {
  if (Array.isArray(value)) {
    return value as T[];
  }

  if (
    value !== null &&
    typeof value === "object"
  ) {
    const data = (
      value as {
        data?: unknown;
      }
    ).data;

    if (Array.isArray(data)) {
      return data as T[];
    }
  }

  return [];
};

const normalizeValue = (
  value: unknown,
): string => {
  if (
    value !== null &&
    typeof value === "object" &&
    "value" in value
  ) {
    return String(
      (
        value as {
          value?: unknown;
        }
      ).value ?? "",
    );
  }

  return String(value ?? "");
};

/* =====================================================
   HOOK
===================================================== */

export default function useExpenseForm() {
  /* ===================================================
     FORM
  =================================================== */

  const [form, setForm] =
    useState<ExpenseFormValues>(
      createDefaultForm(),
    );

  /* ===================================================
     SOURCE MODE
  =================================================== */

  const [expenseMode, setExpenseMode] =
    useState<ExpenseSourceMode>(
      "request",
    );

  /* ===================================================
     REQUEST
  =================================================== */

  const [
    requests,
    setRequests,
  ] = useState<
    ApprovedFundRequest[]
  >([]);

  const [
    selectedRequestId,
    setSelectedRequestId,
  ] = useState("");

  const [
    selectedRequest,
    setSelectedRequest,
  ] =
    useState<ApprovedFundRequest | null>(
      null,
    );

  /* ===================================================
     CASH ACCOUNTS
  =================================================== */

  const [
    cashAccounts,
    setCashAccounts,
  ] = useState<
    ExpenseSelectOption[]
  >([]);

  const [
    cashBalances,
    setCashBalances,
  ] = useState<
    Record<string, number>
  >({});

  /* ===================================================
     PAYMENT METHODS
  =================================================== */

  const [
    paymentMethods,
    setPaymentMethods,
  ] = useState<
    ExpenseSelectOption[]
  >([]);

  /* ===================================================
     BUDGET
  =================================================== */

  const [
    budgets,
    setBudgets,
  ] = useState<Budget[]>([]);

  /* ===================================================
     DIRECT EXPENSE SELECTION
  =================================================== */

  const [
    selectedAllocationId,
    setSelectedAllocationId,
  ] = useState("");

  const [
    selectedCategoryId,
    setSelectedCategoryId,
  ] = useState("");

  const [
    selectedExpenseTypeId,
    setSelectedExpenseTypeId,
  ] = useState("");

  /* ===================================================
     UI
  =================================================== */

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const [submissionPendingApproval, setSubmissionPendingApproval] = useState(false);

  /* ===================================================
     LOAD CASH BALANCES
  =================================================== */

  const loadCashBalances =
    useCallback(
      async (
        accounts: ExpenseSelectOption[],
      ) => {
        const balances: Record<
          string,
          number
        > = {};

        await Promise.all(
          accounts.map(
            async (account) => {
              try {
                const response =
                  await axios.get(
                    `/company/accounting/cash-accounts/${account.value}/balance`,
                  );

                balances[
                  account.value
                ] = Number(
                  response.data
                    ?.data
                    ?.balance ??
                    response.data
                      ?.balance ??
                    0,
                );
              } catch {
                balances[
                  account.value
                ] = 0;
              }
            },
          ),
        );

        setCashBalances(
          balances,
        );
      },
      [],
    );

  /* ===================================================
     LOAD INITIAL DATA
  =================================================== */

  useEffect(() => {
    let mounted = true;

    const loadData =
      async () => {
        setLoading(true);
        setErrorMessage("");

        try {
          const [
            requestResponse,
            accountResponse,
            budgetResponse,
            methodResponse,
          ] =
            await Promise.all([
              axios.get(
                "/company/accounting/fund-requests",
                {
                  params: {
                    status:
                      "approved",
                  },
                },
              ),

              axios.get(
                "/company/accounting/cash-accounts",
              ),

              axios.get(
                "/company/accounting/budgets",
              ),

              axios.get(
                "/company/accounting/payment-methods",
              ),
            ]);

          if (!mounted) {
            return;
          }

          /* REQUEST */

          const requestData =
            extractArray<ApprovedFundRequest>(
              requestResponse.data,
            );

          const approvedRequests =
            requestData.filter(
              (request) =>
                String(
                  request.status ??
                    "",
                ).toLowerCase() ===
                "approved",
            );

          setRequests(
            approvedRequests,
          );

          /* CASH ACCOUNTS */

          const accounts =
            extractArray<CashAccount>(
              accountResponse.data,
            ).filter(
              (account) => account.is_active !== false && account.isActive !== false,
            );

          const mappedAccounts =
            accounts.map(
              (account) => ({
                label:
                  account.account_name ??
                  account.accountName ??
                  account.name ??
                  "-",

                value:
                  account.id,
              }),
            );

          setCashAccounts(
            mappedAccounts,
          );

          /* PAYMENT METHODS */

          const methods =
            extractArray<PaymentMethod>(
              methodResponse.data,
            );

          setPaymentMethods(
            methods.map(
              (method) => ({
                label:
                  method.name,

                value:
                  method.code,
              }),
            ),
          );

          /* BUDGETS */

          const budgetData =
            extractArray<Budget>(
              budgetResponse.data,
            );

          setBudgets(
            budgetData,
          );

          /* BALANCES */

          await loadCashBalances(
            mappedAccounts,
          );
        } catch (error) {
          console.error(
            "LOAD EXPENSE DATA ERROR",
            error,
          );

          if (mounted) {
            setErrorMessage(
              "Gagal memuat data pengeluaran.",
            );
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
  }, [
    loadCashBalances,
  ]);

  /* ===================================================
     ACTIVE ALLOCATIONS
  =================================================== */

  const activeAllocations =
    useMemo(
      () =>
        budgets
          .filter(
            (budget) =>
              String(
                budget.status ??
                  "",
              ).toLowerCase() ===
              "active",
          )
          .flatMap(
            (budget) =>
              budget.allocations ??
              [],
          ),
      [budgets],
    );

  /* ===================================================
     DIRECT BUDGET OPTIONS
  =================================================== */

  const budgetOptions =
    useMemo<ExpenseSelectOption[]>(
      () =>
        activeAllocations.map(
          (allocation) => ({
            label:
              allocation.name,
            value:
              allocation.id,
          }),
        ),
      [activeAllocations],
    );

  /* ===================================================
     DIRECT CATEGORY OPTIONS
  =================================================== */

  const categoryOptions =
    useMemo<ExpenseSelectOption[]>(
      () => {
        const map = new Map<
          string,
          string
        >();

        activeAllocations
          .filter(
            (allocation) =>
              !selectedAllocationId ||
              allocation.id ===
                selectedAllocationId,
          )
          .flatMap(
            (allocation) =>
              allocation.items ??
              [],
          )
          .forEach((item) => {
            if (
              !item.expense_category_id ||
              !item.expense_category_name
            ) {
              return;
            }

            if (
              !map.has(
                item.expense_category_id,
              )
            ) {
              map.set(
                item.expense_category_id,
                item.expense_category_name,
              );
            }
          });

        return Array.from(
          map.entries(),
        ).map(
          ([
            value,
            label,
          ]) => ({
            label,
            value,
          }),
        );
      },
      [
        activeAllocations,
        selectedAllocationId,
      ],
    );

  /* ===================================================
     DIRECT EXPENSE TYPE OPTIONS
  =================================================== */

  const expenseTypeOptions =
    useMemo<
      ExpenseSelectOption[]
    >(
      () =>
        activeAllocations
          .filter(
            (allocation) =>
              !selectedAllocationId ||
              allocation.id ===
                selectedAllocationId,
          )
          .flatMap(
            (allocation) =>
              allocation.items ??
              [],
          )
          .filter(
            (item) =>
              item.expense_category_id ===
              selectedCategoryId,
          )
          .filter(
            (item) =>
              Boolean(
                item.expense_type_id,
              ),
          )
          .map(
            (item) => ({
              label:
                item.expense_type_name ??
                "-",

              value:
                item.expense_type_id ??
                "",
            }),
          ),
      [
        activeAllocations,
        selectedAllocationId,
        selectedCategoryId,
      ],
    );

  /* ===================================================
     SELECTED REQUEST
  =================================================== */

  useEffect(() => {
    const request =
      requests.find(
        (item) =>
          item.id ===
          selectedRequestId,
      ) ?? null;

    setSelectedRequest(
      request,
    );

    /*
     * Jangan mengisi form ketika
     * mode sedang direct.
     */

    if (
      expenseMode !== "request"
    ) {
      return;
    }

    if (!request) {
      return;
    }

    /*
     * Data Permintaan Dana menjadi
     * default transaksi kas keluar.
     */

    setForm(
      (previous) => ({
        ...previous,

        reference_no:
          request.invoice_number ??
          "",

        description:
          request.description ??
          "",

        amount:
          Number(request.total_amount ?? (Number(request.amount ?? 0) + Number(request.tax_amount ?? 0))),

        payment_method_code:
          request.payment_method ??
          previous.payment_method_code,
      }),
    );
  }, [
    requests,
    selectedRequestId,
    expenseMode,
  ]);

  /* ===================================================
     SELECTED REQUEST BUDGET ITEM
  =================================================== */

  const requestBudgetItem =
    useMemo(() => {
      if (
        !selectedRequest
      ) {
        return null;
      }

      const budget =
        budgets.find(
          (item) =>
            item.id ===
            selectedRequest.budget_id,
        );

      if (!budget) {
        return null;
      }

      const allocation =
        budget.allocations?.find(
          (item) =>
            item.id ===
            selectedRequest.allocation_id,
        );

      if (!allocation) {
        return null;
      }

      const item =
        allocation.items?.find(
          (candidate) =>
            candidate.id ===
            selectedRequest.budget_item_id,
        );

      return item ?? null;
    }, [
      budgets,
      selectedRequest,
    ]);

  /* ===================================================
     DIRECT BUDGET ITEM
  =================================================== */

  const directBudgetItem =
    useMemo(() => {
      if (
        !selectedAllocationId ||
        !selectedCategoryId ||
        !selectedExpenseTypeId
      ) {
        return null;
      }

      const allocation =
        activeAllocations.find(
          (item) =>
            item.id ===
            selectedAllocationId,
        );

      if (!allocation) {
        return null;
      }

      const item =
        allocation.items?.find(
          (candidate) =>
            candidate.expense_category_id ===
              selectedCategoryId &&
            candidate.expense_type_id ===
              selectedExpenseTypeId,
        );

      return item ?? null;
    }, [
      activeAllocations,
      selectedAllocationId,
      selectedCategoryId,
      selectedExpenseTypeId,
    ]);

  /* ===================================================
     SELECTED BUDGET ITEM
  =================================================== */

  const selectedBudgetItem =
    expenseMode === "request"
      ? requestBudgetItem
      : directBudgetItem;

  /* ===================================================
     BUDGET VALUES
  =================================================== */

  const budgetAmount =
    Number(
      selectedBudgetItem
        ?.budget_amount ??
        0,
    );

  const realizationAmount =
    Number(
      selectedBudgetItem
        ?.realization_total ??
        0,
    );

  const availableAmount =
    Math.max(
      budgetAmount -
        realizationAmount,
      0,
    );

  /* ===================================================
     SELECTED CASH BALANCE
  =================================================== */

  const selectedCashBalance =
    useMemo(
      () =>
        form.cash_account_id
          ? Number(
              cashBalances[
                form.cash_account_id
              ] ?? 0,
            )
          : 0,
      [
        cashBalances,
        form.cash_account_id,
      ],
    );

  /* ===================================================
     DIRECT SELECTION HELPERS
  =================================================== */

  const selectedDirectAllocation =
    useMemo(
      () =>
        activeAllocations.find(
          (allocation) =>
            allocation.id ===
            selectedAllocationId,
        ) ?? null,
      [
        activeAllocations,
        selectedAllocationId,
      ],
    );

  const selectedDirectCategory =
    useMemo(
      () => {
        if (
          !selectedCategoryId
        ) {
          return null;
        }

        const item =
          selectedDirectAllocation?.items?.find(
            (candidate) =>
              candidate.expense_category_id ===
              selectedCategoryId,
          );

        return item
          ? {
              id:
                selectedCategoryId,

              name:
                item.expense_category_name ??
                null,
            }
          : null;
      },
      [
        selectedDirectAllocation,
        selectedCategoryId,
      ],
    );

  const selectedDirectExpenseType =
    useMemo(
      () => {
        if (
          !selectedExpenseTypeId
        ) {
          return null;
        }

        const item =
          selectedDirectAllocation?.items?.find(
            (candidate) =>
              candidate.expense_type_id ===
              selectedExpenseTypeId,
          );

        return item ?? null;
      },
      [
        selectedDirectAllocation,
        selectedExpenseTypeId,
      ],
    );

  /* ===================================================
     VALIDATION
  =================================================== */

  const exceedsCash =
    form.amount >
    selectedCashBalance;

  const exceedsBudget =
    form.amount >
    availableAmount;

  /*
   * Request:
   * - request wajib dipilih
   * - budget item request wajib tersedia
   *
   * Direct:
   * - allocation wajib
   * - category wajib
   * - expense type wajib
   */

  const sourceValid =
    expenseMode === "request"
      ? Boolean(
          selectedRequestId &&
            selectedRequest,
        )
      : Boolean(
          selectedAllocationId &&
            selectedCategoryId &&
            selectedExpenseTypeId,
        );

  const budgetValid =
    Boolean(
      selectedBudgetItem,
    );

  const formValid =
    Boolean(
      sourceValid &&
        budgetValid &&
        form.date &&
        form.cash_account_id &&
        form.payment_method_code &&
        form.amount > 0 &&
        !exceedsCash &&
        !exceedsBudget,
    );

  /* ===================================================
     FORM UPDATE
  =================================================== */

  const updateForm = (
    value: ExpenseFormValues,
  ) => {
    setForm(value);
  };

  /* ===================================================
     REQUEST CHANGE
  =================================================== */

  const handleRequestChange =
    (
      requestId: string,
    ) => {
      setSelectedRequestId(
        requestId,
      );

      /*
       * Kosongkan request ketika
       * user menghapus pilihan.
       */

      if (!requestId) {
        setSelectedRequest(
          null,
        );

        setForm(
          (previous) => ({
            ...previous,
            reference_no: "",
            description: "",
            amount: 0,
          }),
        );
      }
    };

  /* ===================================================
     MODE CHANGE
  =================================================== */

  const handleModeChange =
    (
      mode: ExpenseSourceMode,
    ) => {
      setExpenseMode(mode);
      setErrorMessage("");

      /*
       * REQUEST MODE
       */

      if (mode === "request") {
        setSelectedAllocationId(
          "",
        );

        setSelectedCategoryId(
          "",
        );

        setSelectedExpenseTypeId(
          "",
        );

        /*
         * Jangan hapus request.
         * Jika sebelumnya sudah memilih request,
         * datanya bisa digunakan kembali.
         */

        return;
      }

      /*
       * DIRECT MODE
       */

      setSelectedRequestId(
        "",
      );

      setSelectedRequest(
        null,
      );

      /*
       * Reset field yang berasal
       * dari Permintaan Dana.
       */

      setForm(
        (previous) => ({
          ...previous,

          reference_no: "",

          description: "",

          amount: 0,
        }),
      );
    };

  /* ===================================================
     DIRECT BUDGET CHANGE
  =================================================== */

  const handleAllocationChange =
    (
      allocationId: string,
    ) => {
      setSelectedAllocationId(
        allocationId,
      );

      setSelectedCategoryId(
        "",
      );

      setSelectedExpenseTypeId(
        "",
      );
    };

  /* ===================================================
     DIRECT CATEGORY CHANGE
  =================================================== */

  const handleCategoryChange =
    (
      categoryId: string,
    ) => {
      setSelectedCategoryId(
        categoryId,
      );

      setSelectedExpenseTypeId(
        "",
      );
    };

  /* ===================================================
     DIRECT EXPENSE TYPE CHANGE
  =================================================== */

  const handleExpenseTypeChange =
    (
      expenseTypeId: string,
    ) => {
      setSelectedExpenseTypeId(
        expenseTypeId,
      );

      /*
       * Jika item memiliki catatan,
       * gunakan sebagai default keterangan.
       */

      const item =
        selectedDirectAllocation?.items?.find(
          (candidate) =>
            candidate.expense_type_id ===
            expenseTypeId,
        );

      if (
        item?.note &&
        !form.description.trim()
      ) {
        setForm(
          (previous) => ({
            ...previous,
            description:
              item.note ?? "",
          }),
        );
      }
    };

  /* ===================================================
     SUBMIT
  =================================================== */

  const submit =
    async () => {
      if (
        submitting ||
        !formValid
      ) {
        return false;
      }

      setSubmitting(true);
      setErrorMessage("");
      setSubmissionPendingApproval(false);

      try {
        const formData =
          new FormData();

        /* =================================================
           SOURCE
        ================================================= */

        if (
          expenseMode ===
            "request" &&
          selectedRequest
        ) {
          formData.append(
            "fund_request_id",
            selectedRequest.id,
          );
        }

        /* =================================================
           BUDGET
        ================================================= */

        if (
          expenseMode ===
          "request"
        ) {
          if (
            selectedRequest
              ?.budget_id
          ) {
            formData.append(
              "budget_id",
              selectedRequest.budget_id,
            );
          }

          if (
            selectedRequest
              ?.budget_item_id
          ) {
            formData.append(
              "budget_item_id",
              selectedRequest.budget_item_id,
            );
          }

          if (
            selectedRequest
              ?.allocation_id
          ) {
            formData.append(
              "allocation_id",
              selectedRequest.allocation_id,
            );
          }
        } else {
          /*
           * DIRECT EXPENSE
           */

          if (
            selectedAllocationId
          ) {
            formData.append(
              "allocation_id",
              selectedAllocationId,
            );
          }

          if (
            selectedBudgetItem?.id
          ) {
            formData.append(
              "budget_item_id",
              selectedBudgetItem.id,
            );
          }
        }

        /* =================================================
           EXPENSE POSITION
        ================================================= */

        const categoryId =
          expenseMode ===
          "request"
            ? selectedRequest
                ?.expense_category_id
            : selectedCategoryId;

        const expenseTypeId =
          expenseMode ===
          "request"
            ? selectedRequest
                ?.expense_type_id
            : selectedExpenseTypeId;

        if (categoryId) {
          formData.append(
            "expense_category_id",
            categoryId,
          );
        }

        if (expenseTypeId) {
          formData.append(
            "expense_type_id",
            expenseTypeId,
          );
        }

        /* =================================================
           TRANSACTION
        ================================================= */

        formData.append(
          "date",
          form.date,
        );

        formData.append(
          "amount",
          String(
            form.amount,
          ),
        );

        formData.append(
          "description",
          form.description.trim(),
        );

        formData.append(
          "reference_no",
          form.reference_no.trim(),
        );

        formData.append(
          "cash_account_id",
          form.cash_account_id,
        );

        formData.append(
          "payment_method_code",
          form.payment_method_code,
        );

        /*
         * Tandai sumber transaksi.
         *
         * Backend boleh mengabaikan field ini
         * jika belum membutuhkannya.
         */

        formData.append(
          "source",
          expenseMode,
        );

        /* =================================================
           PAYMENT PROOF
        ================================================= */

        if (
          form.payment_proof
        ) {
          formData.append(
            "payment_proof",
            form.payment_proof,
          );
        }

        /* =================================================
           SAVE
        ================================================= */

        const response = await axios.post(
          "/company/accounting/expense-records",
          formData,
          {
            headers: {
              "Content-Type":
                "multipart/form-data",
            },
          },
        );
        const savedExpense = response.data?.data ?? response.data;
        setSubmissionPendingApproval(savedExpense?.approval_status === "pending");

        /* =================================================
           REFRESH BALANCE
        ================================================= */

        await loadCashBalances(
          cashAccounts,
        );

        /* =================================================
           REQUEST COMPLETED
        ================================================= */

        if (
          expenseMode ===
            "request" &&
          selectedRequest
        ) {
          setRequests(
            (previous) =>
              previous.filter(
                (request) =>
                  request.id !==
                  selectedRequest.id,
              ),
          );
        }

        /* =================================================
           RESET
        ================================================= */

        reset();

        return true;
      } catch (error: unknown) {
        console.error(
          "SAVE EXPENSE ERROR",
          error,
        );

        const responseData = (
          error as {
            response?: {
              data?: {
                message?: unknown;
              };
            };
          }
        )?.response?.data;

        const message =
          responseData?.message;

        setErrorMessage(
          Array.isArray(
            message,
          )
            ? message.join(
                ", ",
              )
            : typeof message ===
                "string"
              ? message
              : "Gagal menyimpan transaksi pengeluaran.",
        );

        return false;
      } finally {
        setSubmitting(false);
      }
    };

  /* ===================================================
     RESET
  =================================================== */

  const reset = () => {
    setSelectedRequestId(
      "",
    );

    setSelectedRequest(
      null,
    );

    setSelectedAllocationId(
      "",
    );

    setSelectedCategoryId(
      "",
    );

    setSelectedExpenseTypeId(
      "",
    );

    setForm(
      createDefaultForm(),
    );

    setErrorMessage("");
  };

  /* ===================================================
     RETURN
  =================================================== */

  return {
    /* =================================================
       FORM
    ================================================= */

    form,

    setForm,

    updateForm,

    reset,

    /* =================================================
       SOURCE
    ================================================= */

    expenseMode,

    onModeChange:
      handleModeChange,

    /* =================================================
       REQUEST
    ================================================= */

    requests,

    selectedRequest,

    selectedRequestId,

    onRequestChange:
      handleRequestChange,

    /* =================================================
       CASH
    ================================================= */

    cashAccounts,

    cashBalances,

    selectedCashBalance,

    /* =================================================
       PAYMENT
    ================================================= */

    paymentMethods,

    /* =================================================
       BUDGET
    ================================================= */

    budgets,

    activeAllocations,

    budgetOptions,

    selectedAllocationId,

    onAllocationChange:
      handleAllocationChange,

    categoryOptions,

    selectedCategoryId,

    onCategoryChange:
      handleCategoryChange,

    expenseTypeOptions,

    selectedExpenseTypeId,

    onExpenseTypeChange:
      handleExpenseTypeChange,

    selectedDirectAllocation,

    selectedDirectCategory,

    selectedDirectExpenseType,

    selectedBudgetItem,

    budgetAmount,

    realizationAmount,

    availableAmount,

    /* =================================================
       VALIDATION
    ================================================= */

    exceedsCash,

    exceedsBudget,

    sourceValid,

    budgetValid,

    formValid,

    /* =================================================
       UI
    ================================================= */

    loading,

    submitting,

    errorMessage,

    submissionPendingApproval,

    /* =================================================
       ACTION
    ================================================= */

    submit,
  };
}
