//======================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\saldo-awal\page.tsx
//======================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CircleSlash, Trash2 } from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable from "@/components/ui/tables/CartTable";
import BaseModal from "@/components/modals/BaseModal";

import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";

/* ================= TYPES ================= */
type CashAccountOption = {
  label: string;
  value: string;
};

type SaldoAwalItem = {
  id: string;
  cash_account: string;
  amount: string; // ✅ dari BE memang string decimal
  transaction_date: string;
  description?: string;
};

/* ================= PAGE ================= */
export default function SaldoAwalKasPage() {
  const router = useRouter();

  /* ===== UI STATE ===== */
  const [openForm, setOpenForm] = useState(false);
  const [loading, setLoading] = useState(false);

  /* ===== FORM STATE ===== */
  const [akunKas, setAkunKas] = useState("");
  const [nominal, setNominal] = useState<number>(0);
  const [nominalDisplay, setNominalDisplay] = useState("");
  const [tanggal, setTanggal] = useState<string>("");
  const [keterangan, setKeterangan] = useState("");

  /* ===== DATA STATE ===== */
  const [cashAccounts, setCashAccounts] = useState<CashAccountOption[]>([]);
  const [listSaldo, setListSaldo] = useState<SaldoAwalItem[]>([]);

  /* ===== DELETE MODAL ===== */
  const [openDelete, setOpenDelete] = useState(false);
  const [password, setPassword] = useState("");
  const [targetId, setTargetId] = useState<string | null>(null);

  /* ================= FETCH ================= */
  const fetchCashAccounts = async () => {
    const res = await axios.get("/company/accounting/accounts");

    const accounts = res.data?.data || res.data || [];

    const options = accounts.map((a: any) => ({
      label: a.accountName,
      value: a.id,
    }));

    setCashAccounts(options);

    if (options.length && !akunKas) {
      setAkunKas(options[0].value);
    }
  };

  const fetchSaldoAwal = async () => {
    const res = await axios.get("/company/accounting/opening-balance");

    const data = res.data?.data || res.data || [];
    setListSaldo(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    fetchCashAccounts();
    fetchSaldoAwal();
  }, []);

  /* ================= SAVE ================= */
  const handleSimpan = async () => {
    if (!akunKas || nominal <= 0 || !tanggal) return;

    setLoading(true);
    try {
      await axios.post("/company/accounting/opening-balance", {
        cash_account_id: akunKas,
        amount: Number(nominal), // pastikan number murni
        description: keterangan || undefined,
      });


      setNominal(0);
      setNominalDisplay("");
      setKeterangan("");
      setTanggal(""); // reset
      setOpenForm(false);
      fetchSaldoAwal();
    } finally {
      setLoading(false);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async () => {
    if (!targetId) return;

    try {
      await axios.delete(
        `/company/accounting/opening-balance/${targetId}`,
        {
          headers: {
            Authorization: `Tenant ${password}`,
          },
        },
      );
      fetchSaldoAwal();
    } catch (err: any) {
      alert(
        err?.response?.data?.message ||
          "Password salah atau tidak diizinkan",
      );
    } finally {
      setPassword("");
      setTargetId(null);
      setOpenDelete(false);
    }
  };

  /* ================= TABLE ================= */
  const columns: any[] = [
    { key: "no", label: "No", width: 60 },
    { key: "cash_account", label: "Akun Kas" }, // ✅ WAJIB ADA
    { key: "dateFormatted", label: "Tanggal" },
    {
      key: "amountFormatted",
      label: "Modal Awal",
      align: "right",
      render: (row: any) => (   // 🔥 parameter pertama adalah ROW
        <div className="flex justify-between items-center gap-2">
          <span className="font-semibold">
            Rp {row.amountFormatted}
          </span>
          <ActionButton
            variant="secondary"
            onClick={() => {
              setTargetId(row.id);
              setOpenDelete(true);
            }}
          >
            <Trash2 size={16} />
          </ActionButton>
        </div>
      ),
    },
    { key: "description", label: "Keterangan" },
  ];

  const mappedData = (Array.isArray(listSaldo) ? listSaldo : []).map(
    (item, index) => ({
      ...item,
      no: index + 1,
      cash_account: item.cash_account,
      amountFormatted: Number(item.amount || 0).toLocaleString("id-ID"),
      dateFormatted: item.transaction_date
        ? new Date(item.transaction_date).toLocaleDateString("id-ID")
        : "-",
    }),
  );

  /* ================= RENDER ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Saldo Awal Akun Kas"
        subtitle="Menentukan saldo awal untuk setiap akun kas saat penggunaan sistem dimulai"
        icon={<CircleSlash size={24} />}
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

      {!openForm && (
        <ActionButton
          variant="primary"
          className="min-w-[200px]"
          onClick={() => setOpenForm(true)}
        >
          + Saldo Awal
        </ActionButton>
      )}

      {openForm && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 bg-white dark:bg-black/20">
          <div className="space-y-4">
            {/* ===== ROW 1 ===== */}
            <div className="grid md:grid-cols-3 gap-4">
              <DatePicker
                label="Tanggal"
                value={tanggal}
                onChange={(val) => setTanggal(val ?? "")}
              />

              <SelectDropdown
                label="Akun Kas"
                value={akunKas}
                options={cashAccounts}
                onChange={(val) => setAkunKas(String(val))}
              />

              <TextInput
                label="Saldo Awal"
                prefix="Rp"
                value={nominalDisplay}
                onChange={(val) => {
                  const str = String(val);
                  const raw = str.replace(/\D/g, "");
                  const num = Number(raw);
                  setNominal(num);
                  setNominalDisplay(num ? num.toLocaleString("id-ID") : "");
                }}
              />
            </div>

            {/* ===== ROW 2 ===== */}
            <TextAreaInput
              label="Keterangan"
              value={keterangan}
              onChange={(v) => setKeterangan(String(v))}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <ActionButton
              variant="outline"
              onClick={() => setOpenForm(false)}
            >
              Tutup
            </ActionButton>

            <ActionButton
              variant="primary"
              loading={loading}
              onClick={handleSimpan}
            >
              Simpan Saldo Awal
            </ActionButton>
          </div>

        </div>
      )}

      <CartTable
        columns={columns}
        data={mappedData}
        striped
        hoverable
      />

      {/* ===== DELETE MODAL ===== */}
      <BaseModal
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        title="Konfirmasi Hapus"
      >
        <div className="space-y-4">
          <p className="text-sm">
            Masukkan password <strong>owner</strong>{" "}
            untuk menghapus saldo awal ini.
          </p>

          <TextInput
            type="password"
            label="Password"
            value={password}
            onChange={(v) => setPassword(String(v))}
          />

          <div className="flex justify-end gap-2">
            <ActionButton
              variant="outline"
              onClick={() => setOpenDelete(false)}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant="destructive"
              onClick={handleDelete}
            >
              Hapus
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
