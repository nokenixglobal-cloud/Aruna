"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRightLeft, Banknote, CheckCircle2, Landmark, Wallet } from "lucide-react";

import axios from "@/lib/axios";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import BaseModal from "@/components/modals/BaseModal";

type AccountOption = {
  [key: string]: unknown;
  value: string;
  label: string;
  name: string;
  type: "KAS" | "BANK";
  balance: number;
};
type DialogState = "confirm" | "success" | "error" | null;

const todayLocal = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};
const formatRupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

export default function TransferAkunPage() {
  const router = useRouter();
  const [transferDate, setTransferDate] = useState("");
  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState(0);
  const [amountDisplay, setAmountDisplay] = useState("");
  const [accounts, setAccounts] = useState<AccountOption[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loading, setLoading] = useState(false);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [dialogMessage, setDialogMessage] = useState("");
  const [transferReference, setTransferReference] = useState("");

  useEffect(() => {
    let mounted = true;
    setTransferDate(todayLocal());
    const loadAccounts = async () => {
      setLoadingAccounts(true);
      try {
        const response = await axios.get("/company/accounting/cash-ledger");
        const source = Array.isArray(response.data) ? response.data : response.data?.data ?? [];
        const options: AccountOption[] = source.map((account: any) => {
          const type = String(account.type).toUpperCase() === "BANK" ? "BANK" : "KAS";
          const name = String(account.name ?? "Tanpa Nama");
          const balance = Number(account.balance ?? 0);
          return {
            value: String(account.id),
            name,
            type,
            balance,
            label: `${name} · ${type === "BANK" ? "Bank" : "Kas"} · ${formatRupiah(balance)}`,
          };
        });
        if (mounted) setAccounts(options);
      } catch (error) {
        console.error("LOAD TRANSFER ACCOUNTS ERROR", error);
        if (mounted) {
          setAccounts([]);
          setDialogMessage("Daftar rekening tidak dapat dimuat. Muat ulang halaman lalu coba lagi.");
          setDialog("error");
        }
      } finally {
        if (mounted) setLoadingAccounts(false);
      }
    };
    void loadAccounts();
    return () => { mounted = false; };
  }, []);

  const sourceAccount = accounts.find((account) => account.value === fromAccount) ?? null;
  const destinationAccount = accounts.find((account) => account.value === toAccount) ?? null;
  const canTransfer = Boolean(
    !loadingAccounts && !loading &&
    fromAccount && toAccount && fromAccount !== toAccount &&
    amount > 0 && amount <= Number(sourceAccount?.balance ?? 0) && transferDate,
  );
  const destinationOptions = useMemo(
    () => accounts.map((account) => ({ ...account, disabled: account.value === fromAccount })),
    [accounts, fromAccount],
  );

  const handleAmountChange = (rawValue: string) => {
    const digits = rawValue.replace(/\D/g, "");
    if (!digits) {
      setAmount(0);
      setAmountDisplay("");
      return;
    }
    const numeric = Number(digits);
    setAmount(numeric);
    setAmountDisplay(numeric.toLocaleString("id-ID"));
  };

  const requestTransfer = () => {
    if (!fromAccount || !toAccount) {
      setDialogMessage("Pilih rekening asal dan rekening tujuan terlebih dahulu.");
      setDialog("error");
      return;
    }
    if (fromAccount === toAccount) {
      setDialogMessage("Rekening asal dan tujuan harus berbeda.");
      setDialog("error");
      return;
    }
    if (!transferDate || amount <= 0) {
      setDialogMessage("Lengkapi tanggal dan nominal transfer dengan benar.");
      setDialog("error");
      return;
    }
    if (amount > Number(sourceAccount?.balance ?? 0)) {
      setDialogMessage("Nominal transfer melebihi saldo rekening asal.");
      setDialog("error");
      return;
    }
    setDialog("confirm");
  };

  const submitTransfer = async () => {
    if (!canTransfer) return;
    setLoading(true);
    try {
      const response = await axios.post("/company/accounting/cash-transfers", {
        transfer_date: transferDate,
        from_account_id: fromAccount,
        to_account_id: toAccount,
        amount,
        description: description.trim(),
      });
      setTransferReference(String(response.data?.transfer_reference ?? response.data?.data?.transfer_reference ?? ""));
      setDialog("success");
    } catch (error: any) {
      console.error("TRANSFER ERROR", error);
      const message = error?.response?.data?.message;
      setDialogMessage(Array.isArray(message) ? message.join(", ") : message ?? "Transfer tidak berhasil disimpan. Periksa saldo dan rekening yang dipilih.");
      setDialog("error");
    } finally {
      setLoading(false);
    }
  };

  const closeSuccess = () => {
    setDialog(null);
    router.replace("/dashboard/keuangan/kas-bank");
  };

  return (
    <div className="space-y-6 px-2 pb-28 text-[var(--fg)]">
      <PageHeader
        title="Transfer Antar Rekening"
        subtitle="Pindahkan dana antar rekening aktif perusahaan dengan pencatatan mutasi otomatis."
        icon={<ArrowRightLeft size={24} />}
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SummaryCard title="Saldo Rekening Asal" value={formatRupiah(sourceAccount?.balance ?? 0)} icon={Wallet} accent="red" />
        <SummaryCard title="Saldo Rekening Tujuan" value={formatRupiah(destinationAccount?.balance ?? 0)} icon={Landmark} accent="blue" />
      </div>

      <GlassCard className="space-y-6 p-4 sm:p-6">
        <div className="flex items-center gap-3 border-b border-[var(--border-soft)] pb-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><ArrowRightLeft size={18} /></span>
          <div>
            <h2 className="text-sm font-bold">Detail Transfer</h2>
            <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Pilih rekening yang dimiliki company ini dan tentukan nominal pemindahan dana.</p>
          </div>
        </div>

        {accounts.length < 2 && !loadingAccounts && (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-700">
            Transfer memerlukan sedikitnya dua rekening aktif. Tambahkan rekening dari Pengaturan Keuangan.
          </div>
        )}

        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
          <SearchableSelect
            label="Rekening Asal"
            required
            value={fromAccount}
            onChange={(value) => {
              const next = String(value);
              setFromAccount(next);
              if (next === toAccount) setToAccount("");
            }}
            options={accounts}
            disabled={loadingAccounts || accounts.length === 0}
            placeholder={loadingAccounts ? "Memuat rekening…" : "Pilih rekening asal"}
          />
          <span className="hidden h-10 w-10 items-center justify-center self-end rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--primary)] md:flex"><ArrowRightLeft size={16} /></span>
          <SearchableSelect
            label="Rekening Tujuan"
            required
            value={toAccount}
            onChange={(value) => setToAccount(String(value))}
            options={destinationOptions}
            disabled={loadingAccounts || accounts.length < 2}
            placeholder={loadingAccounts ? "Memuat rekening…" : "Pilih rekening tujuan"}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <DatePicker label="Tanggal Transfer" value={transferDate} onChange={(value) => setTransferDate(value ?? "")} required />
          <TextInput
            label="Nominal Transfer"
            prefix="Rp"
            value={amountDisplay}
            onChange={handleAmountChange}
            inputMode="numeric"
            placeholder="0"
            className="text-right"
            required
          />
        </div>

        {sourceAccount && amount > sourceAccount.balance && (
          <p className="-mt-2 text-xs font-medium text-[var(--danger)]">Nominal melebihi saldo rekening asal.</p>
        )}

        <TextAreaInput
          label="Keterangan"
          placeholder="Contoh: pemindahan saldo operasional"
          value={description}
          onChange={(value) => setDescription(String(value))}
        />

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--primary)]/20 bg-[var(--brand-primary-soft)] px-4 py-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">Nilai Transfer</p>
            <p className="mt-1 text-lg font-bold text-[var(--primary)]">{formatRupiah(amount)}</p>
          </div>
          <Banknote size={21} className="text-[var(--primary)]" />
        </div>
      </GlassCard>

      <StickyActionCard
        icon={<ArrowRightLeft size={18} />}
        title="Simpan Transfer"
        description="Transfer akan dicatat sebagai dana keluar dan dana masuk pada kedua rekening."
        actionsClassName="w-full sm:w-auto"
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:justify-end">
            <ActionButton variant="outline" className="w-full sm:w-auto" disabled={loading} onClick={() => router.back()}>Batal</ActionButton>
            <ActionButton variant="primary" icon={ArrowRightLeft} className="w-full sm:w-auto" disabled={!canTransfer} onClick={requestTransfer}>Lanjutkan Transfer</ActionButton>
          </div>
        }
      />

      <BaseModal
        open={dialog === "confirm"}
        onClose={() => !loading && setDialog(null)}
        title="Konfirmasi Transfer"
        subtitle={formatRupiah(amount)}
        icon={<ArrowRightLeft size={19} />}
        size="sm"
        role="alertdialog"
        footer={<div className="flex justify-end gap-2"><ActionButton variant="outline" disabled={loading} onClick={() => setDialog(null)}>Periksa Lagi</ActionButton><ActionButton variant="primary" loading={loading} disabled={!canTransfer} onClick={() => void submitTransfer()}>Simpan Transfer</ActionButton></div>}
      >
        <div className="space-y-2 text-sm text-[var(--text-soft)]">
          <p><span className="font-semibold text-[var(--fg)]">Dari:</span> {sourceAccount?.name ?? "-"}</p>
          <p><span className="font-semibold text-[var(--fg)]">Ke:</span> {destinationAccount?.name ?? "-"}</p>
          <p><span className="font-semibold text-[var(--fg)]">Tanggal:</span> {transferDate || "-"}</p>
          <p>Saldo rekening asal akan berkurang dan saldo rekening tujuan bertambah dengan nominal yang sama.</p>
        </div>
      </BaseModal>

      <BaseModal
        open={dialog === "success"}
        onClose={closeSuccess}
        title="Transfer Berhasil"
        subtitle={formatRupiah(amount)}
        icon={<CheckCircle2 size={20} />}
        size="sm"
        footer={<ActionButton variant="primary" onClick={closeSuccess}>Kembali ke Kas & Bank</ActionButton>}
      >
        <div className="space-y-2 text-sm text-[var(--text-soft)]">
          <p>Transfer berhasil dicatat pada mutasi kedua rekening.</p>
          {transferReference && <p>Referensi transfer: <span className="font-semibold text-[var(--fg)]">{transferReference}</span></p>}
        </div>
      </BaseModal>

      <BaseModal
        open={dialog === "error"}
        onClose={() => setDialog(null)}
        title="Transfer Belum Berhasil"
        icon={<ArrowRightLeft size={19} />}
        size="sm"
        footer={<ActionButton variant="primary" onClick={() => setDialog(null)}>Periksa Kembali</ActionButton>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{dialogMessage}</p>
      </BaseModal>
    </div>
  );
}
