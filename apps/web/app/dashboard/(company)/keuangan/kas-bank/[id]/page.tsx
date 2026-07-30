//================================================================
// apps\web\app\dashboard\(company)\keuangan\kas-bank\[id]\page.tsx
//================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "@/lib/axios";
import Link from "next/link";
import { ArrowLeft, ArrowDownCircle, ArrowUpCircle, Wallet } from "lucide-react";
import type { TableColumn } from "@/components/ui/tables/CartTable";

import PageHeader from "@/components/ui/common/PageHeader";
import StatCard from "@/components/ui/cards/StatCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable from "@/components/ui/tables/CartTable";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";

type Mutation = {
  date: string;
  type: "IN" | "OUT";
  description: string;
  amount: number;
  reference?: string;
};

export default function AccountMutationPage() {
  const { id } = useParams();
  const router = useRouter();

  const [accountName, setAccountName] = useState("");
  const [balance, setBalance] = useState(0);
  const [data, setData] = useState<Mutation[]>([]);
  const [loading, setLoading] = useState(true);

  const [period, setPeriod] = useState("Bulan ini");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

useEffect(() => {
  if (!id) return;

  (async () => {
    try {
      // saldo akun
      const balRes = await axios.get(
        `/company/accounting/cash-ledger/${id}/balance`
      );
      setBalance(Number(balRes.data.balance || 0));

      // mutasi akun
      const ledgerRes = await axios.get(
        `/company/accounting/cash-ledger/${id}`
      );

      setData(
        (ledgerRes.data || []).map((l: any) => ({
          date: l.posting_date,
          type: l.amount_in > 0 ? "IN" : "OUT",
          description: l.description,
          reference: l.source_reference,
          amount: Number(l.amount_in || l.amount_out || 0),
        }))
      );

      // nama akun (ambil dari ledger pertama)
      if (ledgerRes.data?.length) {
        setAccountName(ledgerRes.data[0].account_name ?? "Akun");
      }

    } catch (e) {
      console.error("FETCH LEDGER ERROR", e);
    } finally {
      setLoading(false);
    }
  })();
}, [id]);


  const totalIn = data.filter(d => d.type === "IN").reduce((a, b) => a + b.amount, 0);
  const totalOut = data.filter(d => d.type === "OUT").reduce((a, b) => a + b.amount, 0);

  const columns: TableColumn[] = [
    { key: "no", label: "No" },
    { key: "date", label: "Tanggal" },
    { key: "description", label: "Keterangan" },
    { key: "reference", label: "Referensi" },
    { key: "type", label: "Jenis" },
    {
      key: "amountFormatted",
      label: "Nominal",
      align: "right",
    },
  ];

  const tableData = data.map((m, i) => ({
    ...m,
    no: i + 1,
    amountFormatted: `Rp ${m.amount.toLocaleString("id-ID")}`,
    type: m.type === "IN" ? "Masuk" : "Keluar",
  }));

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title={`Mutasi ${accountName}`}
        subtitle="Riwayat pergerakan dana pada akun"
        icon={<Wallet size={24} />}
        className="mt-8"
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {/* FILTER */}
      <GlassCard>
        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="text-sm font-medium">Periode</label>
            <SelectDropdown
              value={period}
              onChange={(v) => setPeriod(v as string)}
              options={[
                { value: "Hari ini", label: "Hari ini" },
                { value: "Minggu ini", label: "Minggu ini" },
                { value: "Bulan ini", label: "Bulan ini" },
                { value: "Tahun ini", label: "Tahun ini" },
                { value: "Custom", label: "Custom" },
              ]}
            />
          </div>

          {period === "Custom" && (
            <>
              <TextInput type="date" value={startDate} onChange={setStartDate} />
              <TextInput type="date" value={endDate} onChange={setEndDate} />
            </>
          )}
        </div>
      </GlassCard>

      {/* STAT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Saldo Saat Ini"
          value={`Rp ${balance.toLocaleString("id-ID")}`}
          icon={<Wallet size={18} />}
          color="blue"
        />
        <StatCard
          title="Total Masuk"
          value={`Rp ${totalIn.toLocaleString("id-ID")}`}
          icon={<ArrowDownCircle size={18} />}
          variant="success"
        />
        <StatCard
          title="Total Keluar"
          value={`Rp ${totalOut.toLocaleString("id-ID")}`}
          icon={<ArrowUpCircle size={18} />}
          color="red"
        />
      </div>

      {/* TABLE */}
      <GlassCard>
        <h3 className="font-semibold text-lg mb-4">Daftar Mutasi</h3>

        <CartTable
          columns={columns}
          data={tableData}
          loading={loading}
          striped
          hoverable
        />
      </GlassCard>
    </div>
  );
}
