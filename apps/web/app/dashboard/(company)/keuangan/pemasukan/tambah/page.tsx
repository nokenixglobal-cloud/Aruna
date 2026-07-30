//===================================================================
// apps\web\app\dashboard\(company)\keuangan\pemasukan\tambah\page.tsx
//===================================================================


"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";

import DatePicker from "@/components/ui/forms/DatePicker";
import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

// ============================
// TYPES
// ============================
type IncomeRow = {
  id: string;
  income_date: string;
  type_name: string;
  description: string;
  reference_no?: string;
  amount: number;
  account_name: string;
  payment_method?: string;
};

// ============================
// PAGE
// ============================
export default function TambahPemasukanPage() {
  const router = useRouter();

  // ===== UI =====
  const [openForm, setOpenForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allBalances, setAllBalances] = useState<Record<string, number>>({});

  // ===== FORM STATE =====
  const [tanggal, setTanggal] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [akunKas, setAkunKas] = useState("");
  const [saldoKas, setSaldoKas] = useState<number>(0);

  const [kategori, setKategori] = useState("");
  const [jenis, setJenis] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [keterangan, setKeterangan] = useState("");

  const [nominal, setNominal] = useState<number>(0);
  const [nominalDisplay, setNominalDisplay] = useState("");

  // ===== MASTER DATA =====
  const [akunKasOptions, setAkunKasOptions] = useState<
    { value: string; label: string }[]
  >([]);

  const [kategoriRaw, setKategoriRaw] = useState<any[]>([]);
  const [kategoriOptions, setKategoriOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [jenisOptions, setJenisOptions] = useState<
    { value: string; label: string }[]
  >([]);

  const [paymentMethods, setPaymentMethods] = useState<
    { value: string; label: string }[]
  >([]);

  // ===== LIST =====
  const [rows, setRows] = useState<IncomeRow[]>([]);

  // ================= FETCH MASTER =================
  useEffect(() => {
    (async () => {
      try {
        const [akunRes, kategoriRes, methodRes] = await Promise.all([
          axios.get("/company/accounting/accounts"),
          axios.get("/company/accounting/income-categories"),
          axios.get("/company/accounting/payment-methods"),
        ]);

        setAkunKasOptions(
          akunRes.data
            .filter((a: any) => a.isActive)
            .map((a: any) => ({
              value: a.id,
              label: a.accountName,
            }))
        );
        const methods = methodRes.data?.data || methodRes.data || [];

        setPaymentMethods(
          methods.map((m: any) => ({
            label: m.name,
            value: m.code,
          }))
        );

        setKategoriRaw(kategoriRes.data);
        setKategoriOptions(
          kategoriRes.data.map((c: any) => ({
            value: c.id,
            label: c.name,
          }))
        );
      } catch (e) {
        console.error("FETCH MASTER ERROR", e);
      }
    })();
  }, []);

  // ================= SALDO CARD =================  
  useEffect(() => {
    if (akunKasOptions.length === 0) return;

    (async () => {
      const balances: Record<string, number> = {};

      await Promise.all(
        akunKasOptions.map(async (acc) => {
          try {
            const res = await axios.get(
              `/company/accounting/cash-accounts/${acc.value}/balance`
            );
            balances[acc.label] = Number(res.data.balance || 0);
          } catch {
            balances[acc.label] = 0;
          }
        })
      );

      setAllBalances(balances);
    })();
  }, [akunKasOptions]);


  // ================= DEPENDENT JENIS =================
  useEffect(() => {
    if (!kategori) {
      setJenis("");
      setJenisOptions([]);
      return;
    }

    const selected = kategoriRaw.find((c) => c.id === kategori);
    if (!selected) return;

    setJenisOptions(
      (selected.types || []).map((t: any) => ({
        value: t.id,
        label: t.name,
      }))
    );
  }, [kategori, kategoriRaw]);

  // ================= SALDO REALTIME =================
useEffect(() => {
  if (!akunKas) {
    setSaldoKas(0);
    return;
  }

  (async () => {
    try {
      const res = await axios.get(
        `/company/accounting/cash-accounts/${akunKas}/balance`
      );
      setSaldoKas(Number(res.data.balance || 0));
    } catch {
      setSaldoKas(0);
    }
  })();
}, [akunKas]);

  // ================= FETCH LIST =================
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(
          "/company/accounting/income-records"
        );
        setRows(res.data);
      } catch (e) {
        console.error("FETCH LIST ERROR", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ================= SUBMIT =================
  const handleSubmit = async () => {
    if (!akunKas || !kategori || !jenis || !nominal) return;

    try {
      await axios.post("/company/accounting/income-records", {
        income_date: tanggal,
        cash_account_id: akunKas,
        category_id: kategori,
        type_id: jenis,
        amount: nominal,
        payment_method: paymentMethod,
        reference_no: referenceNo,
        description: keterangan,
      });

      setOpenForm(false);
      setReferenceNo("");
      setPaymentMethod("");
      setKeterangan("");
      setNominal(0);
      setNominalDisplay("");

      // reload list
      const res = await axios.get(
        "/company/accounting/income-records"
      );
      setRows(res.data);
    } catch (e) {
      console.error("SAVE ERROR", e);
    }
  };

  // ================= TABLE =================
  const columns: TableColumn<any>[] = [
    { key: "no", label: "No" },
    { key: "income_date", label: "Tanggal" },
    { key: "type_name", label: "Jenis Pemasukan" },
    { key: "description", label: "Keterangan" },
    { key: "reference_no", label: "No. Bukti" },
    { key: "amountFormatted", label: "Nominal", align: "right" },
    { key: "account_name", label: "Akun Kas" },
    { key: "payment_method", label: "Metode" },
  ];

  const tableData = rows.map((r, i) => ({
    ...r,
    no: i + 1,
    amountFormatted: Number(r.amount).toLocaleString("id-ID"),
  }));

  const isFormValid =
    tanggal &&
    akunKas &&
    kategori &&
    jenis &&
    nominal > 0;  

  // ============================ UI ============================
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Kas Masuk"
        subtitle="Pencatatan pemasukan kas perusahaan"
        className="mt-8"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ===== RINGKASAN SALDO KAS ===== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {akunKasOptions.map((acc) => (
          <SummaryCard
            key={acc.value}
            title={acc.label}
            value={`Rp ${(allBalances[acc.label] || 0).toLocaleString("id-ID")}`}
          />
        ))}
      </div>

      {!openForm && (
        <ActionButton
          variant="primary"
          icon={<Plus size={20} />}
          onClick={() => setOpenForm(true)}
        >
          Pemasukan
        </ActionButton>
      )}

      {openForm && (
        <div className="rounded-xl border p-6 bg-white dark:bg-black/20 space-y-6">

          {/* BARIS 1 */}
          <div className="grid md:grid-cols-3 gap-4">
            <DatePicker
              label="Tanggal"
              value={tanggal}
              onChange={(val:any)=>{
                if (val instanceof Date) {
                  setTanggal(val.toISOString().slice(0,10));
                } else {
                  setTanggal(val ?? "");
                }
              }}
            />

            <SelectDropdown
              label="Akun Kas"
              value={akunKas}
              onChange={(val:any)=>{
                const id = typeof val === "object" ? val.value : val;
                setAkunKas(id);
              }}
              options={akunKasOptions}
            />


            <TextInput
              label="Saldo Kas"
              value={`Rp ${saldoKas.toLocaleString("id-ID")}`}
              disabled
            />
          </div>

          {/* BARIS 2 */}
          <div className="grid md:grid-cols-3 gap-4">
            <SelectDropdown
              label="Kategori"
              value={kategori}
              onChange={(val:any)=>setKategori(val?.value ?? val)}
              options={kategoriOptions}
            />
            <SelectDropdown
              label="Jenis"
              value={jenis}
              onChange={(val:any)=>setJenis(val?.value ?? val)}
              options={jenisOptions}
              disabled={!kategori}
            />

            <TextInput
              label="Nominal"
              prefix="Rp"
              value={nominalDisplay}
              onChange={(val:any) => {
                const raw =
                  typeof val === "string"
                    ? val
                    : val?.target?.value ?? "";

                const angka = raw.replace(/[^0-9]/g, "");

                if (!angka) {
                  setNominal(0);
                  setNominalDisplay("");
                  return;
                }

                const num = Number(angka);
                setNominal(num);
                setNominalDisplay(num.toLocaleString("id-ID"));
              }}
            />

          </div>

          {/* BARIS 3 */}
          <div className="grid md:grid-cols-3 gap-4">
            <SelectDropdown
              label="Metode Pembayaran"
              value={paymentMethod}
              onChange={(val:any)=>setPaymentMethod(val?.value ?? val)}
              options={paymentMethods}
              placeholder="Pilih Metode"
            />

            <TextInput
              label="No. Bukti / Referensi"
              value={referenceNo}
              onChange={(val:any)=>setReferenceNo(val?.target?.value ?? val ?? "")}
            />

            <TextInput
              label="Keterangan"
              value={keterangan}
              onChange={(val:any)=>setKeterangan(val?.target?.value ?? val ?? "")}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <ActionButton
              variant="outline"
              className="w-40 justify-center"
              onClick={() => setOpenForm(false)}
            >
              Tutup
            </ActionButton>

            <ActionButton
              variant="primary"
              className="w-40 justify-center"
              onClick={handleSubmit}
              disabled={!isFormValid}
            >
              Simpan Pemasukan
            </ActionButton>
          </div>
        </div>
      )}

      <CartTable columns={columns} data={tableData} striped hoverable />
    </div>
  );
}
