//===========================================================
// D:\aruna\apps\web\app\dashboard\keuangan\kas-bank\page.tsx
//===========================================================

//===================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\kas-bank\page.tsx
//===================================================================

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Wallet, Landmark, ArrowRightLeft } from "lucide-react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import StatCard from "@/components/ui/cards/StatCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable from "@/components/ui/tables/CartTable";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

type Account = {
  id: string;
  name: string;
  type: "KAS" | "BANK";
  balance: number;
};

export default function KasBankPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("SEMUA");

// ================= FETCH REAL DATA =================
// ================= FETCH REAL DATA =================
useEffect(() => {
  (async () => {
    try {
      const res = await axios.get("/company/accounting/cash-ledger");

      setAccounts(
        (res.data || []).map((a: any) => {
          const raw = String(a.type || "").toUpperCase();

          const type: "KAS" | "BANK" =
            raw === "BANK" ? "BANK" : "KAS"; // default KAS

          return {
            id: a.id,
            name: a.name,
            type,
            balance: Number(a.balance || 0),
          };
        })
      );
    } catch (e) {
      console.error("FETCH KAS & BANK ERROR", e);
    } finally {
      setLoading(false);
    }
  })();
}, []);


  // ================= TOTAL =================
  const totalKas = accounts
    .filter((a) => a.type === "KAS")
    .reduce((t, a) => t + a.balance, 0);

  const totalBank = accounts
    .filter((a) => a.type === "BANK")
    .reduce((t, a) => t + a.balance, 0);

  const totalAll = totalKas + totalBank;

  const filtered =
    filterType === "SEMUA"
      ? accounts
      : accounts.filter(a => a.type === filterType);

  // ================= TABLE =================
  const columns = [
    { key: "no", label: "No" },
    { key: "name", label: "Nama Akun" },
    { key: "type", label: "Jenis" },
    { key: "balanceFormatted", label: "Saldo", align: "right" },
    { key: "action", label: "Aksi" },
  ];

  const tableData = filtered.map((a, i) => ({
    ...a,
    no: i + 1,
    balanceFormatted: `Rp ${a.balance.toLocaleString("id-ID")}`,
    action: (
      <Link href={`/dashboard/keuangan/kas-bank/${a.id}`}>
        <ActionButton size="sm" variant="outline">
          Mutasi
        </ActionButton>
      </Link>
    ),
  }));

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Kas & Bank"
        subtitle="Manajemen rekening kas dan bank perusahaan"
        icon={<Landmark size={24} />}
        className="mt-8"
        actions={
          <Link href="/dashboard/keuangan/kas-bank/transfer">
            <ActionButton
              label="Transfer Antar Akun"
              variant="secondary"
              icon={<ArrowRightLeft size={16} />}
            />
          </Link>
        }
      />

      {/* STAT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Kas"
          value={`Rp ${totalKas.toLocaleString("id-ID")}`}
          icon={<Wallet size={18} />}
          variant="success"
        />
        <StatCard
          title="Total Bank"
          value={`Rp ${totalBank.toLocaleString("id-ID")}`}
          icon={<Landmark size={18} />}
          color="blue"
        />
        <StatCard
          title="Total Saldo"
          value={`Rp ${totalAll.toLocaleString("id-ID")}`}
          icon={<Wallet size={18} />}
          color="purple"
        />
      </div>

      {/* FILTER */}
      <GlassCard>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium">Filter Jenis Akun</label>
            <SelectDropdown
              value={filterType}
              onChange={(v:any) => setFilterType(v?.value ?? v)}
              options={[
                { label: "Semua", value: "SEMUA" },
                { label: "Kas", value: "KAS" },
                { label: "Bank", value: "BANK" },
              ]}
            />
          </div>
        </div>
      </GlassCard>

      {/* TABLE */}
      <GlassCard>
        <h3 className="font-semibold text-lg mb-4">Daftar Rekening</h3>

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
