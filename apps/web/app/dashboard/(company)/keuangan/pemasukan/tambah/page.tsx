"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleDollarSign, FileText, Save, WalletCards } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import DatePicker from "@/components/ui/forms/DatePicker";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";
import { createManualIncome, getIncomeMasters } from "../services/income.service";
import type { IncomeCategory, IncomeOption } from "../types/income";

type DialogState = {
  kind: "confirm" | "success" | "error";
  title: string;
  description: string;
};

function localToday() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function errorMessage(error: any) {
  const message = error?.response?.data?.message;
  return Array.isArray(message) ? message.join(", ") : message || "Transaksi belum dapat disimpan. Periksa data dan coba lagi.";
}

export default function AddManualIncomePage() {
  const router = useRouter();
  const [masterLoading, setMasterLoading] = useState(true);
  const [masterReloadKey, setMasterReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [masterError, setMasterError] = useState("");
  const [accounts, setAccounts] = useState<IncomeOption[]>([]);
  const [categories, setCategories] = useState<IncomeCategory[]>([]);
  const [methods, setMethods] = useState<IncomeOption[]>([]);
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const [date, setDate] = useState(localToday);
  const [accountId, setAccountId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [typeId, setTypeId] = useState("");
  const [amount, setAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    let active = true;
    setMasterLoading(true);
    setMasterError("");
    void getIncomeMasters()
      .then((result) => {
        if (!active) return;
        setAccounts(result.accounts);
        setCategories(result.categories);
        setMethods(result.methods);
      })
      .catch((error) => {
        if (active) setMasterError(errorMessage(error));
      })
      .finally(() => { if (active) setMasterLoading(false); });
    return () => { active = false; };
  }, [masterReloadKey]);

  const selectedCategory = categories.find((category) => category.id === categoryId);
  const types = useMemo(() => (selectedCategory?.types ?? [])
    .filter((type) => type.is_active ?? type.isActive ?? true)
    .map((type) => ({ value: type.id, label: type.name })), [selectedCategory]);

  const dirty = date !== localToday() || Boolean(accountId || categoryId || typeId || amount || paymentMethod || referenceNo || description);
  const valid = Boolean(date && accountId && categoryId && typeId && amount > 0) && !masterLoading && !masterError;

  const goBack = () => router.push("/dashboard/keuangan/pemasukan");
  const requestCancel = () => {
    if (dirty) {
      setDialog({ kind: "confirm", title: "Batalkan pencatatan?", description: "Data yang sudah diisi akan dibuang." });
      return;
    }
    goBack();
  };

  const submit = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      await createManualIncome({
        income_date: date,
        cash_account_id: accountId,
        category_id: categoryId,
        type_id: typeId,
        amount,
        payment_method: paymentMethod || undefined,
        reference_no: referenceNo.trim() || undefined,
        description: description.trim() || undefined,
      });
      setDialog({ kind: "success", title: "Pemasukan tersimpan", description: "Penerimaan manual sudah dicatat dan diposting ke ledger kas." });
    } catch (error) {
      setDialog({ kind: "error", title: "Pemasukan gagal disimpan", description: errorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  const closeDialog = () => {
    if (dialog?.kind === "success") {
      router.push("/dashboard/keuangan/pemasukan/list");
      return;
    }
    setDialog(null);
  };

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Catat Pemasukan Manual"
        subtitle="Catat penerimaan yang tidak berasal dari penjualan unit atau pelunasan piutang."
        icon={<CircleDollarSign size={24} />}
        gradient
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={requestCancel}>Kembali</ActionButton>}
      />

      {masterError ? (
        <GlassCard className="p-5">
          <p className="text-sm font-semibold text-[var(--danger)]">Data pilihan belum dapat dimuat</p>
          <p className="mt-1 text-xs text-[var(--text-soft)]">{masterError}</p>
          <div className="mt-4">
            <ActionButton variant="outline" onClick={() => setMasterReloadKey((key) => key + 1)}>Muat Ulang</ActionButton>
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="space-y-5 p-4 sm:p-6">
          <div className="flex items-start gap-3 border-b border-[var(--border-soft)] pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
              <WalletCards size={19} />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Informasi Penerimaan</h2>
              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                Penjualan unit dan pelunasan piutang masuk otomatis. Gunakan form ini untuk penerimaan lain agar tidak terjadi pencatatan ganda.
              </p>
            </div>
          </div>

          {masterLoading ? (
            <div className="flex items-center gap-3 py-8 text-sm text-[var(--text-soft)]">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--border-soft)] border-t-[var(--primary)]" />
              Memuat akun dan kategori pemasukan…
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <DatePicker
                label="Tanggal Penerimaan"
                value={date}
                onChange={(value) => setDate(value ?? "")}
                required
              />
              <SearchableSelect
                label="Akun Kas/Rekening"
                options={accounts}
                value={accountId}
                onChange={setAccountId}
                placeholder="Pilih akun penerima"
                helperText={accounts.length ? undefined : "Tambahkan akun kas/rekening aktif di pengaturan keuangan."}
                required
              />
              <SearchableSelect
                label="Kategori Pemasukan"
                options={categories.map((category) => ({ value: category.id, label: category.name }))}
                value={categoryId}
                onChange={(value) => { setCategoryId(value); setTypeId(""); }}
                placeholder="Pilih kategori"
                helperText={categories.length ? undefined : "Tambahkan kategori dan jenis pemasukan di pengaturan keuangan."}
                required
              />
              <SearchableSelect
                label="Jenis Pemasukan"
                options={types}
                value={typeId}
                onChange={setTypeId}
                placeholder={categoryId ? "Pilih jenis" : "Pilih kategori dahulu"}
                disabled={!categoryId}
                required
              />
              <TextInput
                label="Nominal Penerimaan"
                value={amount || ""}
                onValueChange={(value) => setAmount(Number(value) || 0)}
                format="thousand"
                prefix="Rp"
                placeholder="0"
                inputMode="numeric"
                required
              />
              <SearchableSelect
                label="Metode Pembayaran"
                options={methods}
                value={paymentMethod}
                onChange={setPaymentMethod}
                placeholder="Pilih metode (opsional)"
              />
              <TextInput
                label="No. Bukti / Referensi"
                value={referenceNo}
                onChange={setReferenceNo}
                placeholder="Nomor bukti transaksi (opsional)"
                iconLeft={<FileText size={15} />}
              />
              <TextInput
                label="Keterangan"
                value={description}
                onChange={setDescription}
                placeholder="Contoh: bunga bank atau pendapatan lain-lain"
              />
            </div>
          )}
        </GlassCard>
      )}

      <StickyActionCard
        icon={<CircleDollarSign size={17} />}
        title="Simpan Pemasukan"
        description="Pastikan penerimaan ini belum tercatat dari transaksi operasional lain."
        actionsClassName="w-full sm:w-auto"
        actions={(
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <ActionButton variant="outline" className="min-w-[104px] sm:min-w-28" onClick={requestCancel} disabled={saving}>Batal</ActionButton>
            <ActionButton icon={Save} className="min-w-[144px] sm:min-w-36" onClick={submit} loading={saving} disabled={!valid || saving}>Simpan Pemasukan</ActionButton>
          </div>
        )}
      />

      {dialog && (
        <BaseModal
          open
          onClose={closeDialog}
          title={dialog.title}
          subtitle={dialog.kind === "confirm" ? "Periksa kembali sebelum melanjutkan." : undefined}
          icon={<CircleDollarSign size={19} />}
          size="sm"
          role={dialog.kind === "confirm" ? "alertdialog" : "dialog"}
          footer={(
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {dialog.kind === "confirm" && <ActionButton variant="outline" onClick={() => setDialog(null)} className="w-full sm:w-auto sm:min-w-28">Lanjut Mengisi</ActionButton>}
              <ActionButton variant={dialog.kind === "confirm" ? "danger" : "primary"} onClick={dialog.kind === "confirm" ? goBack : closeDialog} className="w-full sm:w-auto sm:min-w-32">
                {dialog.kind === "confirm" ? "Buang Data" : dialog.kind === "success" ? "Lihat Riwayat" : "Mengerti"}
              </ActionButton>
            </div>
          )}
        >
          <p className="text-sm leading-6 text-[var(--text-soft)]">{dialog.description}</p>
        </BaseModal>
      )}
    </div>
  );
}
