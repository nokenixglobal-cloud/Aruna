"use client";

import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Banknote, CalendarDays, CheckCircle2, FileText, Hash, WalletCards } from "lucide-react";
import Drawer from "@/components/Drawer";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import DatePicker from "@/components/ui/forms/DatePicker";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import type { CreateManualLedgerEntryInput, SystemCashAccount } from "../types/cash-ledger.types";
import { formatCashLedgerMoney } from "../utils/cash-ledger.format";

type ManualMutationDrawerProps = {
  open: boolean;
  accounts: SystemCashAccount[];
  onClose: () => void;
  onSave: (input: CreateManualLedgerEntryInput) => Promise<void>;
};

type FormValues = {
  account_id: string;
  direction: "IN" | "OUT";
  posting_date: string;
  amount: string;
  source_reference: string;
  description: string;
};

const localToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const initialForm = (): FormValues => ({
  account_id: "",
  direction: "IN",
  posting_date: "",
  amount: "",
  source_reference: "",
  description: "",
});

export default function ManualMutationDrawer({ open, accounts, onClose, onSave }: ManualMutationDrawerProps) {
  const [form, setForm] = useState<FormValues>(initialForm);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const activeAccounts = accounts.filter((account) => account.is_active);
  const selectedAccount = activeAccounts.find((account) => account.id === form.account_id);
  const amount = Number(form.amount || 0);

  useEffect(() => {
    if (open && !form.posting_date) setForm((current) => ({ ...current, posting_date: localToday() }));
  }, [open, form.posting_date]);

  const close = () => {
    if (saving) return;
    setConfirmOpen(false);
    setError("");
    setForm(initialForm());
    onClose();
  };

  const requestSave = () => {
    if (!form.account_id) return setError("Pilih akun kas/bank terlebih dahulu.");
    if (!form.posting_date) return setError("Tanggal mutasi wajib diisi.");
    if (!Number.isSafeInteger(amount) || amount <= 0) return setError("Nominal harus lebih dari nol.");
    if (!form.description.trim()) return setError("Keterangan mutasi wajib diisi.");
    setError("");
    setConfirmOpen(true);
  };

  const confirmSave = async () => {
    setSaving(true);
    setError("");
    try {
      await onSave({
        account_id: form.account_id,
        direction: form.direction,
        posting_date: form.posting_date,
        amount,
        source_reference: form.source_reference.trim() || undefined,
        description: form.description.trim(),
      });
      setConfirmOpen(false);
      setForm(initialForm());
      onClose();
    } catch (cause) {
      setConfirmOpen(false);
      setError(cause instanceof Error ? cause.message : "Mutasi gagal disimpan.");
    } finally {
      setSaving(false);
    }
  };

  return <>
    <Drawer
      open={open}
      onClose={close}
      title="Tambah Mutasi Manual"
      description="Catat uang masuk atau keluar untuk operasional System."
      size="md"
      closeOnOverlayClick={!saving}
      closeOnEscape={!saving}
      footer={<div className="flex w-full gap-3"><ActionButton variant="outline" disabled={saving} onClick={close} className="w-full"><ArrowLeftRight size={16} />Batal</ActionButton><ActionButton disabled={saving || activeAccounts.length === 0} loading={saving} onClick={requestSave} className="w-full"><CheckCircle2 size={16} />Simpan Mutasi</ActionButton></div>}
    >
      <div className="space-y-5">
        {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-200">{error}</div>}
        {activeAccounts.length === 0 && <div role="status" className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">Belum ada akun kas/bank System yang aktif. Aktifkan atau tambahkan akun terlebih dahulu.</div>}

        <SearchableSelect
          label="Akun kas / bank"
          value={form.account_id}
          onChange={(value) => setForm((current) => ({ ...current, account_id: value }))}
          options={activeAccounts.map((account) => ({ value: account.id, label: `${account.account_name}${account.account_code ? ` · ${account.account_code}` : ""}` }))}
          placeholder="Pilih akun kas/bank"
          searchPlaceholder="Cari nama atau kode akun..."
          emptyMessage="Akun kas/bank tidak ditemukan."
          icon={<WalletCards size={16} />}
          required
        />

        <div className="space-y-4">
          <SearchableSelect
            label="Arah mutasi"
            value={form.direction}
            onChange={(value) => setForm((current) => ({ ...current, direction: value as "IN" | "OUT" }))}
            options={[
              { value: "IN", label: "Uang masuk", icon: ArrowDownLeft },
              { value: "OUT", label: "Uang keluar", icon: ArrowUpRight },
            ]}
            placeholder="Pilih arah mutasi"
            icon={<ArrowLeftRight size={16} />}
            required
          />
          <DatePicker
            label="Tanggal mutasi"
            value={form.posting_date}
            onChange={(value) => setForm((current) => ({ ...current, posting_date: value ?? "" }))}
            placeholder="Pilih tanggal"
            icon={<CalendarDays size={16} />}
            required
          />
        </div>

        <div className="space-y-4">
          <TextInput
            label="Nominal (Rp)"
            value={form.amount}
            onChange={(value) => setForm((current) => ({ ...current, amount: value }))}
            format="thousand"
            inputMode="numeric"
            placeholder="Contoh: 500.000"
            iconLeft={<Banknote size={16} />}
            className="text-right"
            required
          />
          <TextInput
            label="Nomor referensi"
            value={form.source_reference}
            onChange={(value) => setForm((current) => ({ ...current, source_reference: value }))}
            placeholder="Opsional, misalnya nomor bukti"
            iconLeft={<Hash size={16} />}
            maxLength={150}
          />
        </div>

        <TextAreaInput
          label="Keterangan"
          value={form.description}
          onChange={(value) => setForm((current) => ({ ...current, description: value }))}
          placeholder="Jelaskan tujuan atau sumber mutasi dana"
          iconLeft={<FileText size={16} />}
          rows={2}
          required
        />
      </div>
    </Drawer>

    <BaseModal
      open={confirmOpen}
      onClose={() => !saving && setConfirmOpen(false)}
      title="Konfirmasi Simpan Mutasi"
      subtitle="Pastikan rincian pencatatan dana sudah benar."
      icon={<CheckCircle2 size={18} />}
      role="alertdialog"
      closeOnOverlay={!saving}
      closeOnEsc={!saving}
      footer={<div className="flex w-full gap-3"><ActionButton variant="outline" disabled={saving} onClick={() => setConfirmOpen(false)} className="w-full">Periksa Lagi</ActionButton><ActionButton disabled={saving} loading={saving} onClick={() => void confirmSave()} className="w-full">Ya, Simpan Mutasi</ActionButton></div>}
    >
      <div className="space-y-3 text-sm">
        <p>Mutasi akan dicatat sebagai <strong>{form.direction === "IN" ? "uang masuk" : "uang keluar"}</strong> pada akun yang dipilih.</p>
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
          <div className="flex items-start justify-between gap-4"><span className="text-[var(--text-soft)]">Akun</span><strong className="text-right text-[var(--fg)]">{selectedAccount?.account_name || "—"}</strong></div>
          <div className="mt-2 flex items-start justify-between gap-4"><span className="text-[var(--text-soft)]">Nominal</span><strong className="text-right tabular-nums text-[var(--fg)]">{formatCashLedgerMoney(amount)}</strong></div>
          <div className="mt-2 flex items-start justify-between gap-4"><span className="text-[var(--text-soft)]">Tanggal</span><strong className="text-right text-[var(--fg)]">{form.posting_date || "—"}</strong></div>
          <div className="mt-2 flex items-start justify-between gap-4"><span className="text-[var(--text-soft)]">Keterangan</span><strong className="max-w-[65%] text-right text-[var(--fg)]">{form.description.trim() || "—"}</strong></div>
        </div>
      </div>
    </BaseModal>
  </>;
}
