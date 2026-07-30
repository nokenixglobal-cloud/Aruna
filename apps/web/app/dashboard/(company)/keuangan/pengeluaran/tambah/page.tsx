//=====================================================================
// apps\web\app\dashboard\(company)\keuangan\pengeluaran\tambah\page.tsx
//=====================================================================

"use client";

import { useState, useEffect, useMemo } from "react";
import { ArrowLeft, Plus, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "@/lib/axios";

import ActionBar from "@/components/ui/common/ActionBar";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

type CashAccountOption = {
  label: string;
  value: string;
};

export default function TembahPengeluaranPage() {
  const router = useRouter();
  const [openForm, setOpenForm] = useState(false);
  const [allBalances, setAllBalances] = useState<Record<string, number>>({});

  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [akunKas, setAkunKas] = useState("");
  const [saldoKas, setSaldoKas] = useState("");
  const [posAnggaran, setPosAnggaran] = useState("");
  const [kategori, setKategori] = useState("");
  const [jenis, setJenis] = useState("");

  const [metode, setMetode] = useState("");
  const [bukti, setBukti] = useState("");
  const [keterangan, setKeterangan] = useState("");

  const [nominal, setNominal] = useState(0);
  const [nominalDisplay, setNominalDisplay] = useState("");

  const [cashAccounts, setCashAccounts] = useState<CashAccountOption[]>([]);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

  const loadBalances = async (accounts: CashAccountOption[]) => {
    const balances: Record<string, number> = {};

    await Promise.all(
      accounts.map(async (acc) => {
        try {
          const res = await axios.get(
            `/company/accounting/cash-accounts/${acc.value}/balance`
          );
          balances[acc.value] = Number(res.data?.balance || 0);
        } catch {
          balances[acc.value] = 0;
        }
      })
    );

    setAllBalances(balances);
  };

  /* ================= FETCH ================= */
  useEffect(() => {
    (async () => {
      try {
        const accRes = await axios.get("/company/accounting/accounts");
        const accounts = accRes.data?.data || accRes.data || [];
        const mappedAccounts: CashAccountOption[] = accounts.map((a: any) => ({
          label: a.accountName,
          value: a.id,
        }));
        setCashAccounts(mappedAccounts);
        const balances: Record<string, number> = {};
        await Promise.all(
          mappedAccounts.map(async (acc) => {
            try {
              const res = await axios.get(
                `/company/accounting/cash-accounts/${acc.value}/balance`
              );
              balances[acc.value] = Number(
                res.data?.data?.balance ?? res.data?.balance ?? 0
              );
            } catch {
              balances[acc.value] = 0;
            }
          })
        );

        setAllBalances(balances);
        const budgetRes = await axios.get("/company/accounting/budgets");
        setBudgets(budgetRes.data?.data || budgetRes.data || []);
        const methodRes = await axios.get(
          "/company/accounting/payment-methods"
        );
        const methods = methodRes.data?.data || methodRes.data || [];
        setPaymentMethods(
          methods.map((m: any) => ({
            label: m.name,
            value: m.code,
          }))
        );
      } catch (err) {
        console.error("FETCH ERROR", err);
      }
    })();
  }, []);

  /* ================= SALDO KAS ================= */
  useEffect(() => {
    const selected = cashAccounts.find((a: any) => a.value === akunKas);
    if (!selected) return;
    const saldo = allBalances[selected.value] || 0;
    setSaldoKas(saldo.toLocaleString("id-ID"));
  }, [akunKas, allBalances, cashAccounts]);

  /* ================= KATEGORI ================= */
  const kategoriOptions = useMemo(() => {
    const list: any[] = [];
    budgets
      .filter((b: any) => b.status === "active")
      .flatMap((b: any) => b.allocations || [])
      .filter((a: any) => !posAnggaran || a.id === posAnggaran)
      .forEach((a: any) => {
        (a.items || []).forEach((i: any) => {
          if (!i?.expense_category_id) return;
          if (!list.find(x => x.value === i.expense_category_id)) {
            list.push({
              label: i.expense_category_name,
              value: i.expense_category_id
            });
          }
        });
      });
    return list;
  }, [budgets, posAnggaran]);


  const jenisOptions = useMemo(
    () =>
      budgets
        .filter((b: any) => b.status === "active")
        .flatMap((b: any) => b.allocations || [])
        .filter((a: any) => !posAnggaran || a.id === posAnggaran)
        .flatMap((a: any) => a.items || [])
        .filter((i: any) => i?.expense_category_id === kategori)
        .map((i: any) => ({
          label: i?.expense_type_name,
          value: i?.expense_type_id,
          note: i?.note,
          dana:
            Number(i?.budget_amount) -
            Number(i?.realization_total || 0),
        })),
    [kategori, budgets, posAnggaran]
  );

  /* ================= RINGKASAN ANGGARAN ================= */
  const kategoriSummary = useMemo(() => {
    if (!posAnggaran) return [];
    const map: Record<string, { name: string; dana: number }> = {};
    budgets
      .filter((b: any) => b.status === "active")
      .flatMap((b: any) => b.allocations || [])
      .filter((a: any) => a.id === posAnggaran)
      .flatMap((a: any) => a.items || [])
      .forEach((i: any) => {
        if (!i?.expense_category_id) return;
        const sisa =
          Number(i?.budget_amount) -
          Number(i?.realization_total || 0);
        if (!map[i.expense_category_id]) {
          map[i.expense_category_id] = {
            name: i.expense_category_name,
            dana: 0
          };
        }
        map[i.expense_category_id].dana += sisa;
      });
    return Object.values(map);
  }, [budgets, posAnggaran]);


  const selectedJenis = jenisOptions.find((j) => j.value === jenis);
  const danaTersedia = selectedJenis?.dana || 0;
  const selectedAccount = cashAccounts.find((a: any) => a.value === akunKas);
  const saldoKasNumber = selectedAccount
    ? allBalances[selectedAccount.value] || 0
    : 0;
  const saldoError = nominal > saldoKasNumber;
  const paguError = nominal > danaTersedia;
  const formValid =
    tanggal &&
    akunKas &&
    kategori &&
    jenis &&
    metode &&
    nominal > 0 &&
    !saldoError &&
    !paguError;

  /* ================= SIMPAN ================= */

  const handleSimpan = async () => {
    if (!nominal || !jenis) {
      alert("Jenis pengeluaran dan nominal wajib diisi.");
      return;
    }
    // ===== VALIDASI SALDO KAS =====
    const selected = cashAccounts.find((a:any) => a.value === akunKas);
    const saldoKasNumber = selected ? (allBalances[selected.value] || 0) : 0;
    if (nominal > saldoKasNumber) {
      alert("Saldo akun kas tidak mencukupi untuk pengeluaran ini.");
      return;
    }
    // ===== VALIDASI PAGU ANGGARAN =====
    if (nominal > danaTersedia) {
      alert("Nominal pengeluaran melebihi pagu dana yang tersedia.");
      return;
    }
    try {
      await axios.post("/company/accounting/expense-records", {
        date: tanggal,
        expense_category_id: kategori,
        expense_type_id: jenis,
        description: keterangan,
        reference_no: bukti,
        amount: nominal,
        cash_account_id: akunKas,
        payment_method_code: metode,
      });
      await loadBalances(cashAccounts);
      setOpenForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Kas Keluar"
        subtitle="Pencatatan transaksi pengeluaran kas"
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
      {/* ===== SUMMARY SALDO ===== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cashAccounts.map((acc) => (
          <SummaryCard
            key={acc.value}
            title={acc.label}
            value={`Rp ${(allBalances[acc.value] || 0).toLocaleString("id-ID")}`}
            icon={<Wallet size={20} />}
          />
        ))}
      </div>
      {!openForm && (
        <ActionButton
          variant="primary"
          icon={<Plus size={20} />}
          onClick={() => setOpenForm(true)}
        >
          Tambah Pengeluaran
        </ActionButton>
      )}
      {openForm && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ================= CARD KIRI ================= */}
          <div className="rounded-2xl border bg-white dark:bg-neutral-900 p-6 shadow-sm space-y-5">
            <ActionBar
              title="Sumber Transaksi"
              subtitle="Pilih akun dan sumber dana"
            />
            <DatePicker
              label="Tanggal"
              value={tanggal}
              onChange={(val: any) => setTanggal(val)}
            />
            <SelectDropdown
              label="Metode Pembayaran"
              value={metode}
              onChange={(val: any) => setMetode(val?.value ?? val)}
              options={paymentMethods}
              placeholder="Pilih Metode"
            />
            <SelectDropdown
              label="Akun Kas"
              value={akunKas}
              onChange={(val: any) => setAkunKas(val)}
              options={cashAccounts}
            />
            <SelectDropdown
              label="Pos Anggaran"
              value={posAnggaran}
              onChange={(val: any) => {
                const v = typeof val === "object" ? val.value : val;
                setPosAnggaran(v);
                setKategori("");
                setJenis("");
              }}
              options={budgets
                .filter((b: any) => b.status === "active")
                .flatMap((b: any) => b.allocations || [])
                .map((a: any) => ({
                  label: a.name,
                  value: a.id,
                }))
              }
            />               
            {posAnggaran && kategoriSummary.length > 0 && (
              <div className="rounded-xl border bg-slate-50 dark:bg-slate-900/40 p-4 space-y-2">
                <div className="text-sm font-semibold text-gray-600 dark:text-slate-300">
                  Ringkasan Anggaran
                </div>
                {kategoriSummary.map((k: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-gray-600 dark:text-slate-400">
                      {k.name}
                    </span>
                    <span className="font-medium text-emerald-600">
                      Rp {k.dana.toLocaleString("id-ID")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* ================= CARD KANAN ================= */}
          <div className="rounded-2xl border bg-white dark:bg-neutral-900 p-6 shadow-sm space-y-5">
            <ActionBar
              title="Detail Pengeluaran"
              subtitle="Tentukan jenis pengeluaran"
            />
            <SelectDropdown
              label="Kategori"
              value={kategori}
              onChange={(val: any) => {
                const v = typeof val === "object" ? val.value : val;
                setKategori(v);
                setJenis("");
              }}
              options={kategoriOptions}
            />         
            <SelectDropdown
              label="Jenis Pengeluaran"
              value={jenis}
              onChange={(val: any) => {
                const v = typeof val === "object" ? val.value : val;
                setJenis(v);
                const item = budgets
                  .flatMap((b: any) => b.allocations || [])
                  .filter((a: any) => a.id === posAnggaran)
                  .flatMap((a: any) => a.items || [])
                  .find((i: any) => i?.expense_type_id === v);

                if (item?.note) {
                  setKeterangan(item.note);
                }
              }}
              options={jenisOptions}
            />
            {/* ===== PANEL INFO ===== */}
            <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-4">
              {!jenis && (
                <div className="text-sm text-gray-500">
                  Belum Ada Pilihan Pengeluaran
                </div>
              )}
              {jenis && (
                <div className="space-y-2">
                  <div className="text-sm text-gray-500">
                    Keterangan Pengeluaran
                  </div>
                  <div className="font-medium">
                    {keterangan || "-"}
                  </div>
                  <div className="text-sm text-gray-500 mt-3">
                    Sisa Pagu Dana
                  </div>
                  <div className="text-lg font-semibold text-blue-700">
                    Rp {danaTersedia.toLocaleString("id-ID")}
                  </div>
                </div>
              )}
            </div>
            <TextInput
              label="Keterangan Pengeluaran"
              value={keterangan}
              onChange={(val: any) =>
                setKeterangan(val?.target?.value ?? val ?? "")
              }
            />         
            <TextInput
              label="Nominal"
              prefix="Rp"
              value={nominalDisplay}
              onChange={(val: any) => {
                const raw =
                  typeof val === "string"
                    ? val
                    : val?.target?.value ?? "";
                const cleaned = raw.replace(/[^\d]/g, "");
                const num = cleaned ? parseInt(cleaned, 10) : 0;
                setNominal(num);
                setNominalDisplay(
                  num ? num.toLocaleString("id-ID") : ""
                );
              }}
            />
            {saldoError && (
              <p className="text-red-500 text-sm mt-1">
                Saldo akun kas tidak mencukupi
              </p>
            )}
            {!saldoError && paguError && (
              <p className="text-red-500 text-sm mt-1">
                Nominal melebihi pagu dana tersedia
              </p>
            )}

            {/* ===== TOMBOL ===== */}
            <div className="flex justify-end gap-3 pt-4">
              <ActionButton
                variant="outline"
                onClick={() => setOpenForm(false)}
              >
                Batal
              </ActionButton>
              <ActionButton
                variant="primary"
                onClick={handleSimpan}
                disabled={!formValid}
              >
                Simpan Pengeluaran
              </ActionButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}