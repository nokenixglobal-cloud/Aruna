//==================================================================
// apps\web\app\dashboard\(company)\keuangan\modal-investasi\tambah\page.tsx
//==================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark, ArrowLeft, TrendingUp } from "lucide-react";

import axios from "@/lib/axios";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";


/* ================= TYPES ================= */

type Mode = "OPENING" | "REGULAR";

type SourceType =
  | "OPENING_CAPITAL"
  | "CAPITAL_ADDITION"
  | "OWNER_INVESTMENT"
  | "MEMBER_EQUITY";

type Option = { label: string; value: string };

/* ================= PAGE ================= */

export default function TambahModalInvestasiPage() {
  const router = useRouter();
  const { company } = useDashboardData();

  const isKoperasi =
    company?.company_type?.toLowerCase() === "koperasi";

  /* ===== MODE ===== */
  const [mode, setMode] = useState<Mode>("REGULAR");

  /* ===== FORM STATE ===== */
  const [tanggal, setTanggal] = useState("");
  const [akunKas, setAkunKas] = useState("");
  const [jenis, setJenis] = useState<SourceType>(
    isKoperasi ? "MEMBER_EQUITY" : "CAPITAL_ADDITION"
  );
  const [partyId, setPartyId] = useState("");
  const [nominal, setNominal] = useState(0);
  const [nominalDisplay, setNominalDisplay] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [loading, setLoading] = useState(false);

  /* ===== OPTIONS ===== */
  const [cashAccounts, setCashAccounts] = useState<Option[]>([]);
  const [parties, setParties] = useState<Option[]>([]);

  /* ================= FETCH ================= */
  useEffect(() => {
    const fetchInit = async () => {
      try {
        // ===============================
        // AKUN KAS / BANK
        // ===============================
        const accRes = await axios.get("/company/accounting/accounts");
        const accounts = Array.isArray(accRes.data)
          ? accRes.data
          : accRes.data?.data || [];

        setCashAccounts(
          accounts.map((a: any) => ({
            label: a.accountName,
            value: a.id,
          }))
        );

        // ===============================
        // PEMILIK / INVESTOR (company_owners)
        // ===============================
        if (!company?.id) {
          setParties([]);
          return;
        }

        const ownerRes = await axios.get(
          `/company/owners/${company.id}`
        );

        const owners = Array.isArray(ownerRes.data)
          ? ownerRes.data
          : ownerRes.data?.data || [];

        setParties(
          owners.map((o: any) => ({
            label: o.full_name,
            value: o.id,
          }))
        );
      } catch (err) {
        // fallback aman
        setCashAccounts([]);
        setParties([]);
      }
    };

    fetchInit();
  }, [company?.id]);


  /* ================= MODE EFFECT ================= */

  useEffect(() => {
    if (mode === "OPENING") {
      setJenis("OPENING_CAPITAL");
    } else {
      setJenis(isKoperasi ? "MEMBER_EQUITY" : "CAPITAL_ADDITION");
    }
  }, [mode, isKoperasi]);

  /* ================= VALIDATION ================= */

  const isValid =
    tanggal &&
    akunKas &&
    nominal > 0 &&
    (mode === "OPENING" || partyId);

  /* ================= SAVE ================= */

  const handleSimpan = async () => {
    if (!isValid) return;

    setLoading(true);
    try {
    await axios.post("/company/accounting/equity-transactions", {
      transaction_date: tanggal,
      cash_account_id: akunKas,
      source_type:
        mode === "OPENING"
          ? "OPENING_CAPITAL"
          : isKoperasi
            ? "MEMBER_EQUITY"
            : "CAPITAL_ADDITION",
      amount: nominal,
      party_id: mode === "OPENING" ? undefined : partyId,
      description: keterangan || undefined,
    });

      router.push("/dashboard/keuangan/modal-investasi");
      } catch (err: any) {        // ⬅️ TAMBAH DI SINI
      alert(
        "Saldo awal untuk akun kas ini sudah ada.\n" +
        "Silakan pilih akun kas lain atau gunakan menu Tambahan Modal."
      );

    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title={
          isKoperasi
            ? "Tambah Modal Koperasi"
            : "Tambah Modal / Investasi"
        }
        subtitle="Pencatatan ekuitas (bukan kas operasional)"
        icon={<Landmark size={24} />}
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

      <div className="rounded-xl border p-6 space-y-6 bg-white dark:bg-black/20">
        {/* MODE */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Mode Transaksi
          </label>

          <div className="grid md:grid-cols-2 gap-4">
            <CheckboxFilterItem
              checked={mode === "OPENING"}
              onChange={() => setMode("OPENING")}
              icon={<Landmark size={20} />}
              label="Modal Awal"
              description="Setoran awal saat perusahaan berdiri. Biasanya hanya satu kali dan menjadi dasar struktur kepemilikan"
            />

            <CheckboxFilterItem
              checked={mode === "REGULAR"}
              onChange={() => setMode("REGULAR")}
              icon={<TrendingUp size={20} />}
              label="Tambahan Modal / Investasi"
              description="Setoran lanjutan dari pemilik. Dapat mengubah porsi kepemilikan saham."
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <DatePicker
            label="Tanggal Transaksi"
            value={tanggal}
            onChange={(v) => setTanggal(v ?? "")}
          />

          <SelectDropdown
            label="Pemilik / Investor"
            value={partyId}
            options={parties}
            onChange={(v) => setPartyId(String(v))}
          />

          <SelectDropdown
            label="Akun Kas / Bank"
            value={akunKas}
            options={cashAccounts}
            onChange={(v) => setAkunKas(String(v))}
          />

          <TextInput
            label="Nominal"
            prefix="Rp"
            value={nominalDisplay}
            onChange={(v) => {
              const raw = String(v).replace(/\D/g, "");
              const num = Number(raw);
              setNominal(num);
              setNominalDisplay(
                num ? num.toLocaleString("id-ID") : ""
              );
            }}
          />
        </div>

        <TextAreaInput
          label="Keterangan (opsional)"
          value={keterangan}
          onChange={(v) => setKeterangan(String(v))}
        />

        <div className="flex gap-2 pt-4">
          <ActionButton variant="outline" onClick={() => router.back()}>
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            loading={loading}
            disabled={!isValid}
            onClick={handleSimpan}
          >
            Simpan Ekuitas
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
