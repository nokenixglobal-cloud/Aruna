"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightLeft, Banknote, Landmark, Plus, Wallet } from "lucide-react";

import axios from "@/lib/axios";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";

type Account = {
  id: string;
  name: string;
  type: "KAS" | "BANK";
  balance: number;
};

type AccountRow = Account & {
  no: number;
  balanceLabel: string;
};

const formatRupiah = (value: number) =>
  `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

export default function KasBankPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filterType, setFilterType] = useState<"SEMUA" | "KAS" | "BANK">("SEMUA");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    const fetchAccounts = async () => {
      setLoading(true);
      setLoadError("");
      try {
        const response = await axios.get("/company/accounting/cash-ledger");
        const source = Array.isArray(response.data) ? response.data : response.data?.data ?? [];
        const rows: Account[] = source.map((account: any) => ({
          id: String(account.id),
          name: String(account.name ?? "Tanpa Nama"),
          type: String(account.type).toUpperCase() === "BANK" ? "BANK" : "KAS",
          balance: Number(account.balance ?? 0),
        }));
        if (mounted) setAccounts(rows);
      } catch (error) {
        console.error("LOAD KAS & BANK ERROR", error);
        if (mounted) {
          setAccounts([]);
          setLoadError("Daftar rekening belum dapat dimuat. Periksa koneksi lalu coba lagi.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void fetchAccounts();
    return () => { mounted = false; };
  }, [reloadKey]);

  const totals = useMemo(() => {
    const cash = accounts.filter((account) => account.type === "KAS").reduce((sum, account) => sum + account.balance, 0);
    const bank = accounts.filter((account) => account.type === "BANK").reduce((sum, account) => sum + account.balance, 0);
    return { cash, bank, total: cash + bank };
  }, [accounts]);

  const filteredAccounts = useMemo(
    () => filterType === "SEMUA" ? accounts : accounts.filter((account) => account.type === filterType),
    [accounts, filterType],
  );

  const tableData: AccountRow[] = filteredAccounts.map((account, index) => ({
    ...account,
    no: index + 1,
    balanceLabel: formatRupiah(account.balance),
  }));

  const columns: DataTableColumn<AccountRow>[] = [
    { key: "no", label: "No", width: 58, align: "center" },
    {
      key: "name",
      label: "Nama Rekening",
      render: (row) => <span className="font-semibold text-[var(--fg)]">{row.name}</span>,
    },
    {
      key: "type",
      label: "Jenis Akun",
      width: 150,
      render: (row) => (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${row.type === "BANK" ? "bg-blue-500/10 text-blue-600" : "bg-emerald-500/10 text-emerald-600"}`}>
          {row.type === "BANK" ? "Bank" : "Kas"}
        </span>
      ),
    },
    { key: "balanceLabel", label: "Saldo Saat Ini", width: 220, align: "right", cellClassName: "font-bold text-[var(--primary)]" },
  ];

  return (
    <div className="space-y-6 px-2 pb-28 text-[var(--fg)]">
      <PageHeader
        title="Kas & Bank"
        subtitle="Pantau saldo rekening dan pergerakan dana perusahaan."
        icon={<Landmark size={24} />}
        className="mt-6"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Total Saldo" value={formatRupiah(totals.total)} icon={Banknote} accent="blue" />
        <SummaryCard title="Saldo Kas" value={formatRupiah(totals.cash)} icon={Wallet} accent="emerald" />
        <SummaryCard title="Saldo Bank" value={formatRupiah(totals.bank)} icon={Landmark} accent="cyan" />
        <SummaryCard title="Rekening Aktif" value={String(accounts.length)} icon={ArrowRightLeft} accent="indigo" />
      </div>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
            <Wallet size={17} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--fg)]">Filter Rekening</h2>
            <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Pilih jenis rekening yang ingin ditampilkan.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SearchableSelect
            label="Jenis Rekening"
            value={filterType}
            onChange={(value) => setFilterType(value as "SEMUA" | "KAS" | "BANK")}
            options={[
              { label: "Semua Rekening", value: "SEMUA" },
              { label: "Kas", value: "KAS" },
              { label: "Bank", value: "BANK" },
            ]}
          />
        </div>
      </GlassCard>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--fg)]">Daftar Rekening</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Pilih baris rekening untuk melihat mutasi.</p>
          </div>
          <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-soft)]">
            {loading ? "Memuat…" : `${filteredAccounts.length} rekening`}
          </span>
        </div>

        {loadError && !loading ? (
          <EmptyState
            title="Rekening belum dapat dimuat"
            description={loadError}
            actionLabel="Muat Ulang"
            onAction={() => {
              setLoading(true);
              setReloadKey((current) => current + 1);
            }}
          />
        ) : !loading && filteredAccounts.length === 0 ? (
          <EmptyState
            title={accounts.length === 0 ? "Belum ada rekening aktif" : "Tidak ada rekening pada filter ini"}
            description={accounts.length === 0 ? "Tambahkan dan aktifkan rekening pada Pengaturan Keuangan." : "Pilih jenis rekening lain untuk melihat data."}
          />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            loading={loading}
            getRowKey={(row) => row.id}
            onRowClick={(row) => router.push(`/dashboard/keuangan/kas-bank/${row.id}`)}
            headerVariant="theme"
            minWidth={680}
            rowClassName="focus-within:bg-[var(--surface-soft)]/40"
          />
        )}
      </GlassCard>

      <StickyActionCard
        icon={<ArrowRightLeft size={18} />}
        title="Transfer Antar Rekening"
        description="Pindahkan saldo di antara rekening aktif milik company ini."
        action={
          <ActionButton icon={Plus} onClick={() => router.push("/dashboard/keuangan/kas-bank/transfer")}>
            Transfer Dana
          </ActionButton>
        }
      />
    </div>
  );
}
