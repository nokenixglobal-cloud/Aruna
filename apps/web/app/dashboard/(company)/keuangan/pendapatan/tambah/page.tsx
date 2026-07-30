//====================================================================
// apps\web\app\dashboard\(company)\keuangan\pendapatan\tambah\page.tsx
//====================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Wallet } from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";

/* ================= TYPES ================= */

type CategoryType =
  | "OPERASIONAL"
  | "NON_OPERASIONAL"
  | "HIBAH";

type Option = {
  label: string;
  value: string;
};

/* ================= PAGE ================= */

export default function TambahPendapatanPage() {
  const router = useRouter();

  /* ===== STATE ===== */
  const [loading, setLoading] = useState(false);

  const [tanggal, setTanggal] = useState("");
  const [kategori, setKategori] =
    useState<CategoryType>("OPERASIONAL");
  const [akunKas, setAkunKas] = useState("");
  const [nominal, setNominal] = useState(0);
  const [nominalDisplay, setNominalDisplay] = useState("");
  const [sumber, setSumber] = useState("");
  const [keterangan, setKeterangan] = useState("");

  /* ===== OPTIONS ===== */
  const [cashAccounts, setCashAccounts] = useState<Option[]>([]);

  /* ================= FETCH ================= */

  useEffect(() => {
    const fetchCashAccounts = async () => {
      const res = await axios.get(
        "/company/accounting/accounts"
      );
      const rows = res.data?.data || res.data || [];

      setCashAccounts(
        rows.map((a: any) => ({
          label: a.accountName,
          value: a.id,
        }))
      );

      if (rows.length) setAkunKas(rows[0].id);
    };

    fetchCashAccounts();
  }, []);

  /* ================= VALIDATION ================= */

  const isValid =
    tanggal && akunKas && nominal > 0 && kategori;

  /* ================= SAVE ================= */

  const handleSimpan = async () => {
    if (!isValid) return;

    setLoading(true);
    try {
      await axios.post(
        "/company/accounting/income-records",
        {
          transaction_date: tanggal,
          cash_account_id: akunKas,
          category_type: kategori,
          amount: nominal,
          source_name: sumber || undefined,
          description: keterangan || undefined,
        }
      );

      router.push("/dashboard/keuangan/pendapatan");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Tambah Pendapatan"
        subtitle="Pencatatan pendapatan operasional dan non-operasional"
        icon={<Wallet size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 bg-white dark:bg-black/20">
        <div className="grid md:grid-cols-2 gap-4">
          <DatePicker
            label="Tanggal Transaksi"
            value={tanggal}
            onChange={(v) => setTanggal(v ?? "")}
          />

          <SelectDropdown
            label="Kategori Pendapatan"
            value={kategori}
            options={[
              {
                label: "Pendapatan Operasional",
                value: "OPERASIONAL",
              },
              {
                label: "Pendapatan Non-Operasional",
                value: "NON_OPERASIONAL",
              },
              {
                label: "Dana Hibah",
                value: "HIBAH",
              },
            ]}
            onChange={(v) =>
              setKategori(v as CategoryType)
            }
          />

          <SelectDropdown
            label="Masuk ke Akun Kas / Bank"
            value={akunKas}
            options={cashAccounts}
            onChange={(v) => setAkunKas(String(v))}
          />

          <TextInput
            label="Nominal Pendapatan"
            prefix="Rp"
            value={nominalDisplay}
            onChange={(val) => {
              const raw = String(val).replace(/\D/g, "");
              const num = Number(raw);
              setNominal(num);
              setNominalDisplay(
                num ? num.toLocaleString("id-ID") : ""
              );
            }}
          />

          <TextInput
            label="Sumber Pendapatan (opsional)"
            placeholder="Contoh: Penjualan Produk A / Hibah Pemerintah"
            value={sumber}
            onChange={(v) => setSumber(String(v))}
          />
        </div>

        <TextAreaInput
          label="Keterangan (opsional)"
          value={keterangan}
          onChange={(v) => setKeterangan(String(v))}
        />

        <div className="flex gap-2 pt-4">
          <ActionButton
            variant="outline"
            onClick={() => router.back()}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            loading={loading}
            disabled={!isValid}
            onClick={handleSimpan}
          >
            Simpan Pendapatan
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
