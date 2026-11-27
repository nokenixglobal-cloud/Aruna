"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownCircle,
  CalendarDays,
  CircleDollarSign,
  ReceiptText,
  Repeat,
  Tags,
  Trash2,
  TrendingDown,
} from "lucide-react";

import axios from "@/lib/axios";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";

type ExpenseRecord = {
  id: string;
  date: string;
  expense_type_name?: string | null;
  description?: string | null;
  reference_no?: string | null;
  amount: number;
  approval_status?: "pending" | "approved" | "rejected";
  cash_account_name?: string | null;
  payment_method_name?: string | null;
  remaining_budget?: number | null;
};

type ExpenseCategorySummary = {
  name: string;
  total: number;
};

type ExpenseRow = ExpenseRecord & {
  no: number;
  dateLabel: string;
  amountLabel: string;
  remainingBudgetLabel: string;
};

type DialogState = "confirm-delete" | "success" | "error" | null;

const asRows = <T,>(value: unknown): T[] => {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object" && Array.isArray((value as { data?: unknown }).data)) {
    return (value as { data: T[] }).data;
  }
  return [];
};

const formatRupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

const formatDate = (value: string) => {
  if (!value) return "-";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
};

const currentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

export default function DashboardPengeluaran() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [categories, setCategories] = useState<ExpenseCategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [targetDelete, setTargetDelete] = useState<ExpenseRecord | null>(null);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [dialogMessage, setDialogMessage] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [summaryResponse, expensesResponse] = await Promise.all([
        axios.get("/company/accounting/expense-records/summary"),
        axios.get("/company/accounting/expense-records"),
      ]);

      const summary = summaryResponse.data?.data ?? summaryResponse.data ?? {};
      const nextExpenses = asRows<ExpenseRecord>(expensesResponse.data?.data ?? expensesResponse.data);
      const nextCategories = Array.isArray(summary.categories)
        ? summary.categories.map((category: { name?: string; total?: number }) => ({
            name: String(category.name || "Tanpa Kategori"),
            total: Number(category.total || 0),
          }))
        : [];

      setMonthlyTotal(Number(summary.total || 0));
      setCategories(nextCategories);
      setExpenses(nextExpenses);
    } catch (error) {
      console.error("LOAD EXPENSES ERROR", error);
      setLoadError("Data pengeluaran belum dapat dimuat. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData, reloadKey]);

  const monthlyExpenses = useMemo(
    () => expenses.filter((expense) => String(expense.date || "").slice(0, 7) === currentMonthKey()),
    [expenses],
  );
  const postedMonthlyExpenses = monthlyExpenses.filter((expense) => (expense.approval_status ?? "approved") === "approved");
  const averageExpense = postedMonthlyExpenses.length ? monthlyTotal / postedMonthlyExpenses.length : 0;
  const tableData: ExpenseRow[] = expenses.map((expense, index) => ({
    ...expense,
    no: index + 1,
    dateLabel: formatDate(expense.date),
    amountLabel: formatRupiah(Number(expense.amount || 0)),
    remainingBudgetLabel: expense.remaining_budget == null
      ? "-"
      : formatRupiah(Number(expense.remaining_budget)),
  }));

  const closeDialog = () => {
    if (deleting) return;
    setDialog(null);
    setDialogMessage("");
    setTargetDelete(null);
  };

  const handleDelete = async () => {
    if (!targetDelete || deleting) return;
    setDeleting(true);
    try {
      await axios.delete(`/company/accounting/expense-records/${targetDelete.id}`);
      setDialog("success");
      setDialogMessage(`Transaksi ${targetDelete.reference_no || targetDelete.description || "pengeluaran"} berhasil dihapus.`);
      setTargetDelete(null);
      await loadData();
    } catch (error: unknown) {
      console.error("DELETE EXPENSE ERROR", error);
      const responseMessage = (error as { response?: { data?: { message?: string | string[] } } })
        ?.response?.data?.message;
      setDialog("error");
      setDialogMessage(Array.isArray(responseMessage)
        ? responseMessage.join(", ")
        : responseMessage || "Pengeluaran gagal dihapus. Muat ulang data lalu coba lagi.");
    } finally {
      setDeleting(false);
    }
  };

  const columns: DataTableColumn<ExpenseRow>[] = [
    { key: "no", label: "No", width: 56, align: "center" },
    { key: "dateLabel", label: "Tanggal", width: 130 },
    {
      key: "expense_type_name",
      label: "Jenis Pengeluaran",
      width: 180,
      render: (row) => <span className="font-semibold text-[var(--fg)]">{row.expense_type_name || "-"}</span>,
    },
    {
      key: "description",
      label: "Keterangan",
      width: 220,
      render: (row) => <span className="line-clamp-2">{row.description || "-"}</span>,
    },
    { key: "reference_no", label: "No. Bukti", width: 140, render: (row) => row.reference_no || "-" },
    { key: "remainingBudgetLabel", label: "Dana Tersedia", width: 170, align: "right" },
    { key: "amountLabel", label: "Nominal", width: 160, align: "right", cellClassName: "font-bold text-[var(--primary)]" },
    { key: "cash_account_name", label: "Akun Kas", width: 160, render: (row) => row.cash_account_name || "-" },
    { key: "payment_method_name", label: "Metode", width: 130, render: (row) => row.payment_method_name || "-" },
    {
      key: "approval_status",
      label: "Status",
      width: 120,
      render: (row) => {
        const status = row.approval_status ?? "approved";
        const label = status === "pending" ? "Menunggu" : status === "rejected" ? "Ditolak" : "Disetujui";
        const tone = status === "pending" ? "text-[var(--warning)] bg-[var(--warning)]/10" : status === "rejected" ? "text-[var(--danger)] bg-[var(--danger)]/10" : "text-[var(--success)] bg-[var(--success)]/10";
        return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${tone}`}>{label}</span>;
      },
    },
    {
      key: "actions",
      label: "Aksi",
      width: 74,
      align: "center",
      render: (row) => (
        <ActionButton
          type="button"
          icon={Trash2}
          variant="ghost"
          size="sm"
          title="Hapus pengeluaran"
          aria-label="Hapus pengeluaran"
          disabled={deleting || row.approval_status === "pending" || row.approval_status === "rejected"}
            onClick={() => {
            setTargetDelete(row);
            setDialog("confirm-delete");
          }}
          className="!rounded-lg !p-2 !text-[var(--danger)] hover:!bg-[var(--danger)]/10"
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 px-2 pb-28 text-[var(--fg)]">
      <PageHeader
        title="Pengeluaran"
        subtitle="Catat dan pantau transaksi biaya perusahaan."
        icon={<TrendingDown size={24} />}
        className="mt-6"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Total Bulan Ini" value={formatRupiah(monthlyTotal)} icon={CircleDollarSign} accent="red" />
        <SummaryCard title="Transaksi Bulan Ini" value={String(postedMonthlyExpenses.length)} icon={ReceiptText} accent="blue" />
        <SummaryCard title="Kategori Bulan Ini" value={String(categories.length)} icon={Tags} accent="indigo" />
        <SummaryCard title="Rata-rata Transaksi" value={formatRupiah(averageExpense)} icon={CalendarDays} accent="amber" />
      </div>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
              <ArrowDownCircle size={18} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[var(--fg)]">Daftar Pengeluaran</h2>
              <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Transaksi terbaru ditampilkan lebih dahulu.</p>
            </div>
          </div>
          {!loading && <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-soft)]">{expenses.length} transaksi</span>}
        </div>

        {loadError && !loading ? (
          <EmptyState
            title="Pengeluaran belum dapat dimuat"
            description={loadError}
            actionLabel="Muat Ulang"
            onAction={() => setReloadKey((current) => current + 1)}
          />
        ) : !loading && expenses.length === 0 ? (
          <EmptyState
            title="Belum ada transaksi pengeluaran"
            description="Mulai dengan mencatat biaya perusahaan. Ringkasan dan riwayat akan tampil di sini."
          />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            loading={loading}
            getRowKey={(row) => row.id}
            minWidth={1320}
            headerVariant="theme"
            emptyText="Belum ada transaksi pengeluaran."
          />
        )}
      </GlassCard>

      <StickyActionCard
        icon={<ReceiptText size={18} />}
        title="Pencatatan Pengeluaran"
        description="Catat transaksi baru atau buka daftar jadwal pengeluaran berulang."
        actionsClassName="w-full sm:w-auto"
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <ActionButton variant="outline" icon={Repeat} className="w-full sm:w-auto" onClick={() => router.push("/dashboard/keuangan/pengeluaran/recurring")}>
              Pengeluaran Berulang
            </ActionButton>
            <ActionButton variant="primary" icon={ReceiptText} className="w-full sm:w-auto" onClick={() => router.push("/dashboard/keuangan/pengeluaran/tambah")}>
              Catat Pengeluaran
            </ActionButton>
          </div>
        }
      />

      <BaseModal
        open={dialog === "confirm-delete"}
        onClose={closeDialog}
        title="Hapus Transaksi Pengeluaran?"
        subtitle="Tindakan ini akan menghapus transaksi beserta pencatatan kas dan realisasi anggarannya."
        icon={<Trash2 size={19} />}
        size="sm"
        role="alertdialog"
        closeOnEsc={!deleting}
        closeOnOverlay={!deleting}
        footer={
          <>
            <ActionButton variant="outline" disabled={deleting} onClick={closeDialog}>Batal</ActionButton>
            <ActionButton variant="destructive" loading={deleting} onClick={() => void handleDelete()}>Hapus Transaksi</ActionButton>
          </>
        }
      >
        <div className="space-y-3 text-sm text-[var(--text-soft)]">
          <p>Pastikan transaksi yang dipilih memang perlu dihapus.</p>
          <p>Jika transaksi ini berasal dari Permintaan Dana, permintaan tersebut akan kembali ke status Disetujui agar dapat dibayar kembali.</p>
          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3">
            <p className="font-semibold text-[var(--fg)]">{targetDelete?.expense_type_name || "Pengeluaran"}</p>
            <p className="mt-1">{targetDelete?.description || "Tanpa keterangan"}</p>
            <p className="mt-1 text-xs">{formatDate(targetDelete?.date || "")} · {formatRupiah(Number(targetDelete?.amount || 0))}</p>
          </div>
        </div>
      </BaseModal>

      <BaseModal
        open={dialog === "success"}
        onClose={closeDialog}
        title="Transaksi Dihapus"
        subtitle="Pencatatan terkait sudah diperbarui."
        icon={<Trash2 size={19} />}
        size="sm"
        footer={<ActionButton variant="primary" onClick={closeDialog}>Selesai</ActionButton>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{dialogMessage}</p>
      </BaseModal>

      <BaseModal
        open={dialog === "error"}
        onClose={closeDialog}
        title="Penghapusan Gagal"
        icon={<Trash2 size={19} />}
        size="sm"
        footer={<ActionButton variant="primary" onClick={closeDialog}>Tutup</ActionButton>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{dialogMessage}</p>
      </BaseModal>
    </div>
  );
}
