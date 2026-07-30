//====================================================================
// apps\web\app\dashboard\(company)\keuangan\kas-bank\transfer\page.tsx
//====================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRightLeft } from "lucide-react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";

import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";

export default function TransferAkunPage() {
  const router = useRouter();

  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [saldoAsal, setSaldoAsal] = useState(0);
  const [saldoTujuan, setSaldoTujuan] = useState(0);
  const [keterangan, setKeterangan] = useState("");

  const [nominal, setNominal] = useState<number>(0);
  const [nominalDisplay, setNominalDisplay] = useState("");

  const [accountOptions, setAccountOptions] = useState<
    { value: string; label: string }[]
  >([]);

  // ================= FETCH AKUN =================
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get("/company/accounting/cash-ledger");
        setAccountOptions(
          res.data.map((a: any) => ({
            value: a.id,
            label: a.name,
          }))
        );
      } catch (e) {
        console.error("FETCH AKUN ERROR", e);
      }
    })();
  }, []);

  // ================= SALDO ASAL =================
  useEffect(() => {
    if (!fromAccount) return setSaldoAsal(0);
    axios
      .get(`/company/accounting/cash-ledger/${fromAccount}/balance`)
      .then((res) => setSaldoAsal(Number(res.data.balance || 0)))
      .catch(() => setSaldoAsal(0));
  }, [fromAccount]);

  // ================= SALDO TUJUAN =================
  useEffect(() => {
    if (!toAccount) return setSaldoTujuan(0);
    axios
      .get(`/company/accounting/cash-ledger/${toAccount}/balance`)
      .then((res) => setSaldoTujuan(Number(res.data.balance || 0)))
      .catch(() => setSaldoTujuan(0));
  }, [toAccount]);

  // ================= SUBMIT =================
  const handleTransfer = async () => {
    if (!fromAccount || !toAccount || !nominal) return;
    if (fromAccount === toAccount) return;

    try {
      await axios.post("/company/accounting/cash-transfers", {
        transfer_date: tanggal,
        from_account_id: fromAccount,
        to_account_id: toAccount,
        amount: nominal,
        description: keterangan,
      });

      router.push("/dashboard/keuangan/kas-bank");
    } catch (e) {
      console.error("TRANSFER ERROR", e);
    }
  };

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Transfer Antar Akun"
        subtitle="Memindahkan dana antar rekening kas & bank"
        icon={<ArrowRightLeft size={24} />}
        className="mt-8"
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {/* STAT SALDO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard
          title="Saldo Akun Asal"
          value={`Rp ${saldoAsal.toLocaleString("id-ID")}`}
          color="red"
        />
        <StatCard
          title="Saldo Akun Tujuan"
          value={`Rp ${saldoTujuan.toLocaleString("id-ID")}`}
          color="blue"
        />
      </div>

      {/* FORM */}
      <GlassCard>
        <div className="grid md:grid-cols-2 gap-4">
          <DatePicker
            label="Tanggal Transfer"
            value={tanggal}
            onChange={(v) => setTanggal(v ?? "")}
          />
          <TextInput
            label="Nominal Transfer"
            prefix="Rp"
            value={nominalDisplay}
            onChange={(val: string) => {
              const raw = val.replace(/[^0-9]/g, "");
              if (!raw) {
                setNominal(0);
                setNominalDisplay("");
                return;
              }
              const num = Number(raw);
              setNominal(num);
              setNominalDisplay(num.toLocaleString("id-ID"));
            }}
          />

          <SelectDropdown
            label="Dari Akun"
            value={fromAccount}
            onChange={(v) => setFromAccount(v as string)}
            options={accountOptions}
          />

          <SelectDropdown
            label="Ke Akun"
            value={toAccount}
            onChange={(v) => setToAccount(v as string)}
            options={accountOptions}
          />

          <div className="md:col-span-2">
            <TextInput
              label="Keterangan Transfer"
              value={keterangan}
              onChange={(v: string) => setKeterangan(v)}
            />
          </div>

        </div>

        <div className="flex gap-2 pt-6">
          <ActionButton variant="outline" onClick={() => router.back()}>
            Batal
          </ActionButton>
          <ActionButton variant="primary" onClick={handleTransfer}>
            Simpan Transfer
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}
