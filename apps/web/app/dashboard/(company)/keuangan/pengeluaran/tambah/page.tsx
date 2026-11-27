//================================================================
// apps\web\app\dashboard\(company)\keuangan\pengeluaran\page.tsx
//================================================================

"use client";

import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  FileText,
  Receipt,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import ExpenseBudgetSummary from "../components/ExpenseBudgetSummary";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseRequestSelector from "../components/ExpenseRequestSelector";
import useExpenseForm from "../hooks/useExpenseForm";

/* =====================================================
   PAGE
===================================================== */

export default function TambahPengeluaranPage() {
  const router = useRouter();
  const [dialog, setDialog] = useState<"confirm" | "success" | "error" | null>(null);
  const [dialogMessage, setDialogMessage] = useState("");

  const {
    /* =================================================
       SOURCE
    ================================================= */

    expenseMode,
    onModeChange,

    /* =================================================
       REQUEST
    ================================================= */

    requests,
    selectedRequest,
    selectedRequestId,
    onRequestChange,

    /* =================================================
       FORM
    ================================================= */

    form,
    updateForm,

    /* =================================================
       CASH
    ================================================= */

    cashAccounts,
    selectedCashBalance,

    /* =================================================
       PAYMENT
    ================================================= */

    paymentMethods,

    /* =================================================
       BUDGET
    ================================================= */

    budgetOptions,
    selectedAllocationId,
    onAllocationChange,

    categoryOptions,
    selectedCategoryId,
    onCategoryChange,

    expenseTypeOptions,
    selectedExpenseTypeId,
    onExpenseTypeChange,

    selectedBudgetItem,
    budgetAmount,
    realizationAmount,
    availableAmount,

    selectedDirectCategory,
    selectedDirectExpenseType,

    /* =================================================
       VALIDATION
    ================================================= */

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
  } = useExpenseForm();

  /* ===================================================
     SUBMIT
  =================================================== */

  const handleSubmit = () => {
    if (!formValid) {
      setDialogMessage("Lengkapi data dan pastikan nominal tidak melebihi saldo maupun sisa pagu.");
      setDialog("error");
      return;
    }
    setDialog("confirm");
  };

  const handleConfirmSubmit = async () => {
    const success = await submit();
    if (success) {
      setDialog("success");
      return;
    }
    setDialogMessage(errorMessage || "Pengeluaran belum berhasil disimpan. Periksa kembali data transaksi.");
    setDialog("error");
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
        title="Kas Keluar"
        subtitle="Pencatatan transaksi pengeluaran kas"
        className="mt-6"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />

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
          LOADING
      ================================================= */}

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
          Memuat data pengeluaran...
        </div>
      )}

      {/* =================================================
          CONTENT
      ================================================= */}

      {!loading && (
        <>
          {/* =================================================
              SOURCE MODE
          ================================================= */}

          <div
            className="
              rounded-3xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              p-5
              shadow-sm
              sm:p-6
            "
          >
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
                <Wallet size={18} />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.15em]
                    text-[var(--primary)]
                  "
                >
                  Sumber Transaksi
                </p>

                <h2
                  className="
                    mt-1
                    text-base
                    font-bold
                    text-[var(--fg)]
                    sm:text-lg
                  "
                >
                  Sumber Pengeluaran
                </h2>

                <p
                  className="
                    mt-1
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                  "
                >
                  Pilih apakah transaksi berasal
                  dari permintaan dana yang disetujui
                  atau dilakukan langsung oleh admin.
                </p>
              </div>
            </div>

            <div className="mt-5">
              <SearchableSelect
                label="Sumber Pengeluaran"
                value={expenseMode}
                onChange={(value: any) => {
                  const nextValue =
                    typeof value ===
                    "object"
                      ? value?.value
                      : value;

                  onModeChange(
                    nextValue ===
                      "direct"
                      ? "direct"
                      : "request",
                  );
                }}
                options={[
                  {
                    label:
                      "Permintaan Dana Disetujui",
                    value:
                      "request",
                  },
                  {
                    label:
                      "Pengeluaran Langsung",
                    value:
                      "direct",
                  },
                ]}
                placeholder="Pilih sumber pengeluaran"
                disabled={submitting}
              />
            </div>
          </div>

          {/* =================================================
              REQUEST MODE
          ================================================= */}

          {expenseMode ===
            "request" && (
            <>
              <ExpenseRequestSelector
                mode={expenseMode}
                requests={requests}
                selectedRequestId={selectedRequestId}
                loading={loading}
                onModeChange={onModeChange}
                onRequestChange={onRequestChange}
              />

              {selectedRequest && (
                <ExpenseBudgetSummary
                  budgetAmount={
                    budgetAmount
                  }
                  realizationAmount={
                    realizationAmount
                  }
                  availableAmount={
                    availableAmount
                  }
                  expenseAmount={
                    form.amount
                  }
                  categoryName={
                    selectedRequest.expense_category_name
                  }
                  expenseTypeName={
                    selectedRequest.expense_type_name
                  }
                />
              )}
            </>
          )}

          {/* =================================================
              DIRECT MODE
          ================================================= */}

          {expenseMode ===
            "direct" && (
            <div
              className="
                rounded-3xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                p-5
                shadow-sm
                sm:p-6
              "
            >
              {/* HEADER */}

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
                  <FileText
                    size={18}
                  />
                </div>

                <div className="min-w-0">
                  <p
                    className="
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.15em]
                      text-[var(--primary)]
                    "
                  >
                    Pengeluaran Langsung
                  </p>

                  <h2
                    className="
                      mt-1
                      text-base
                      font-bold
                      text-[var(--fg)]
                      sm:text-lg
                    "
                  >
                    Tentukan Pos Pengeluaran
                  </h2>

                  <p
                    className="
                      mt-1
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    Digunakan untuk transaksi yang
                    tidak melalui Permintaan Dana.
                  </p>
                </div>
              </div>

              {/* SELECTORS */}

              <div
                className="
                  mt-5
                  grid
                  gap-5
                  md:grid-cols-3
                "
              >
                {/* POS ANGGARAN */}

                <SearchableSelect
                  label="Pos Anggaran"
                  value={
                    selectedAllocationId
                  }
                  onChange={(
                    value: any,
                  ) => {
                    const nextValue =
                      typeof value ===
                      "object"
                        ? value?.value
                        : value;

                    onAllocationChange(
                      nextValue ??
                        "",
                    );
                  }}
                  options={
                    budgetOptions
                  }
                  placeholder="Pilih pos anggaran"
                  disabled={
                    submitting
                  }
                />

                {/* KATEGORI */}

                <SearchableSelect
                  label="Kategori"
                  value={
                    selectedCategoryId
                  }
                  onChange={(
                    value: any,
                  ) => {
                    const nextValue =
                      typeof value ===
                      "object"
                        ? value?.value
                        : value;

                    onCategoryChange(
                      nextValue ??
                        "",
                    );
                  }}
                  options={
                    categoryOptions
                  }
                  placeholder="Pilih kategori"
                  disabled={
                    submitting ||
                    !selectedAllocationId
                  }
                />

                {/* JENIS */}

                <SearchableSelect
                  label="Jenis Pengeluaran"
                  value={
                    selectedExpenseTypeId
                  }
                  onChange={(
                    value: any,
                  ) => {
                    const nextValue =
                      typeof value ===
                      "object"
                        ? value?.value
                        : value;

                    onExpenseTypeChange(
                      nextValue ??
                        "",
                    );
                  }}
                  options={
                    expenseTypeOptions
                  }
                  placeholder="Pilih jenis pengeluaran"
                  disabled={
                    submitting ||
                    !selectedCategoryId
                  }
                />
              </div>

              {/* SELECTED POSITION */}

              {(selectedDirectCategory ||
                selectedDirectExpenseType) && (
                <div
                  className="
                    mt-5
                    rounded-2xl
                    border
                    border-[var(--primary)]/20
                    bg-[var(--brand-primary-soft)]
                    px-4
                    py-3
                  "
                >
                  <p
                    className="
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.12em]
                      text-[var(--text-soft)]
                    "
                  >
                    Pos Pengeluaran
                  </p>

                  <div
                    className="
                      mt-2
                      flex
                      flex-wrap
                      items-center
                      gap-2
                    "
                  >
                    {selectedDirectCategory && (
                      <span
                        className="
                          rounded-lg
                          bg-[var(--card)]
                          px-2.5
                          py-1
                          text-[10px]
                          font-semibold
                          text-[var(--text-soft)]
                        "
                      >
                        {
                          selectedDirectCategory.name
                        }
                      </span>
                    )}

                    {selectedDirectCategory &&
                      selectedDirectExpenseType && (
                        <span className="text-xs text-[var(--text-soft)]">
                          /
                        </span>
                      )}

                    {selectedDirectExpenseType && (
                      <span
                        className="
                          rounded-lg
                          bg-[var(--card)]
                          px-2.5
                          py-1
                          text-[10px]
                          font-semibold
                          text-[var(--primary)]
                        "
                      >
                        {
                          selectedDirectExpenseType.expense_type_name
                        }
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =================================================
              BUDGET SUMMARY — DIRECT
          ================================================= */}

          {expenseMode ===
            "direct" &&
            selectedBudgetItem && (
              <ExpenseBudgetSummary
                budgetAmount={
                  budgetAmount
                }
                realizationAmount={
                  realizationAmount
                }
                availableAmount={
                  availableAmount
                }
                expenseAmount={
                  form.amount
                }
                categoryName={
                  selectedDirectCategory?.name
                }
                expenseTypeName={
                  selectedDirectExpenseType?.expense_type_name
                }
              />
            )}

          {/* =================================================
              EXPENSE FORM
          ================================================= */}

          {(expenseMode ===
            "direct"
            ? Boolean(
                selectedBudgetItem,
              )
            : Boolean(
                selectedRequest,
              )) && (
            <ExpenseForm
              value={form}
              cashAccounts={
                cashAccounts
              }
              paymentMethods={
                paymentMethods
              }
              cashBalance={
                selectedCashBalance
              }
              maxAmount={
                availableAmount
              }
              loading={loading}
              submitting={
                submitting
              }
              onChange={
                updateForm
              }
              onSubmit={
                handleSubmit
              }
              onCancel={() =>
                router.back()
              }
            />
          )}

          {/* =================================================
              DIRECT MODE — INCOMPLETE INFO
          ================================================= */}

          {expenseMode ===
            "direct" &&
            !selectedBudgetItem && (
              <div
                className="
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-4
                  py-4
                "
              >
                <p
                  className="
                    text-xs
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Lengkapi pos pengeluaran terlebih dahulu.
                </p>

                <p
                  className="
                    mt-1
                    text-[10px]
                    leading-4
                    text-[var(--text-soft)]
                  "
                >
                  Pilih Pos Anggaran, Kategori,
                  dan Jenis Pengeluaran untuk
                  melanjutkan pencatatan kas keluar.
                </p>
              </div>
            )}
        </>
      )}
      <BaseModal
        open={dialog === "confirm"}
        onClose={() => !submitting && setDialog(null)}
        title="Konfirmasi Pengeluaran"
        subtitle={`Nominal ${form.amount.toLocaleString("id-ID")}`}
        icon={<Receipt size={19} />}
        size="sm"
        role="alertdialog"
        closeOnEsc={!submitting}
        closeOnOverlay={!submitting}
        footer={
          <>
            <ActionButton variant="outline" disabled={submitting} onClick={() => setDialog(null)}>Periksa Lagi</ActionButton>
            <ActionButton variant="primary" loading={submitting} disabled={!formValid} onClick={() => void handleConfirmSubmit()}>Simpan Pengeluaran</ActionButton>
          </>
        }
      >
        <div className="space-y-2 text-sm text-[var(--text-soft)]">
          <p><span className="font-semibold text-[var(--fg)]">Tanggal:</span> {form.date || "-"}</p>
          <p><span className="font-semibold text-[var(--fg)]">Keterangan:</span> {form.description || "-"}</p>
          <p><span className="font-semibold text-[var(--fg)]">Nominal:</span> Rp {form.amount.toLocaleString("id-ID")}</p>
          <p>Jika approval Pengeluaran diaktifkan, transaksi baru diposting ke kas dan realisasi anggaran setelah disetujui.</p>
        </div>
      </BaseModal>

      <BaseModal
        open={dialog === "success"}
        onClose={() => router.replace("/dashboard/keuangan/pengeluaran")}
        title={submissionPendingApproval ? "Pengeluaran Diajukan" : "Pengeluaran Tersimpan"}
        subtitle={submissionPendingApproval ? "Pengeluaran menunggu persetujuan." : "Transaksi dan realisasi anggaran berhasil dicatat."}
        icon={<CheckCircle2 size={20} />}
        size="sm"
        footer={<ActionButton variant="primary" onClick={() => router.replace("/dashboard/keuangan/pengeluaran")}>Kembali ke Pengeluaran</ActionButton>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">
          {submissionPendingApproval
            ? "Data tersimpan sebagai pengajuan. Saldo kas dan realisasi anggaran akan diperbarui setelah disetujui."
            : "Data pengeluaran telah tersimpan dan saldo akun kas sudah diperbarui."}
        </p>
      </BaseModal>

      <BaseModal
        open={dialog === "error"}
        onClose={() => setDialog(null)}
        title="Pengeluaran Belum Tersimpan"
        icon={<CircleAlert size={19} />}
        size="sm"
        footer={<ActionButton variant="primary" onClick={() => setDialog(null)}>Periksa Kembali</ActionButton>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{dialogMessage}</p>
      </BaseModal>
    </div>
  );
}
