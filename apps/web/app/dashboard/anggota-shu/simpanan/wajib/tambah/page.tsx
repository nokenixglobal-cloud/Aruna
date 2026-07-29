//=======================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\simpanan\wajib\tambah\page.tsx
//=======================================================================

//=======================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\simpanan\wajib\tambah\page.tsx
//=======================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import {
  Wallet,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";
import GlassCard from "@/components/ui/cards/GlassCard";
import TotalsSection from "@/components/ui/common/TotalsSection";

import SelectPremium from "@/components/ui/forms/SelectPremium";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import AnggotaIdentityCard from "@/components/company/koperasi/AnggotaIdentityCard";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput"; 
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= TYPES ================= */

type AnggotaLookup = {
  id: string;
  name: string;
  code: string;
  nik?: string;
  email?: string;
  no_hp?: string;
  alamat?: string;
  foto?: string | null;
};

type RiwayatWajib = {
  periode: string; // YYYY-MM
  status: "LUNAS" | "TUNGGAK";
  nominal: number;
};

/* ================= PAGE ================= */

export default function Page() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [anggotaId, setAnggotaId] = useState<string | null>(null);
  const [anggotaName, setAnggotaName] = useState("");
  const [anggota, setAnggota] = useState<AnggotaLookup | null>(null);

  const [akunKas, setAkunKas] = useState<string>();
  const [akunKasOptions, setAkunKasOptions] = useState<any[]>([]);

  const [tanggal, setTanggal] = useState(dayjs().format("YYYY-MM-DD"));
  const [catatan, setCatatan] = useState("");

  // simpanan wajib
  const [nominalWajib, setNominalWajib] = useState<number>(0);
  const [nominalManual, setNominalManual] = useState<number>(0);

  const [riwayat, setRiwayat] = useState<RiwayatWajib[]>([]);
  const [bulanDipilih, setBulanDipilih] = useState<string>(
    dayjs().format("YYYY-MM")
  );

  /* ================= FETCH MASTER ================= */

  useEffect(() => {
    async function fetchMaster() {
      // pengaturan simpanan
      const s = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/pengaturan-simpanan`,
        { credentials: "include" }
      ).then((r) => r.json());

      setNominalWajib(Number(s?.simpanan_wajib || 0));

      // akun kas
      const k = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/company/accounting/accounts`,
        { credentials: "include" }
      ).then((r) => r.json());

      setAkunKasOptions(
        k
          .filter((x: any) => x.isActive)
          .map((x: any) => ({
            label: x.accountName,
            value: x.id,
          }))
      );
    }

    fetchMaster();
  }, []);

  /* ================= FETCH RIWAYAT (MOCK API READY) ================= */

  useEffect(() => {
    if (!anggotaId) return;

    async function fetchRiwayat() {
      // API siap, DB nyusul
      const r = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/wajib/riwayat/${anggotaId}`,
        { credentials: "include" }
      ).then((res) => res.json());

      setRiwayat(Array.isArray(r) ? r : []);
    }

    fetchRiwayat();
  }, [anggotaId]);

  /* ================= RIWAYAT WAJIB ================= */
  useEffect(() => {
    if (!anggotaId) return;

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/wajib/riwayat/${anggotaId}`,
      { credentials: "include" }
    )
      .then((r) => r.json())
      .then(setRiwayat);
  }, [anggotaId]);
    
  /* ================= SUBMIT ================= */

  async function handleSubmit() {
    if (!anggotaId || !akunKas || !bulanDipilih) return;

    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/wajib`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            anggota_id: anggotaId,
            cash_account_id: akunKas,      // ✅ samakan dengan backend

            periode_bulan: bulanDipilih,   // ✅ INI KUNCINYA
            tanggal: tanggal,

            debit:
              bulanDipilih === dayjs().format("YYYY-MM")
                ? nominalWajib
                : nominalManual || nominalWajib,
            keterangan: catatan,
          }),
        }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Gagal menyimpan simpanan wajib");
      }

      alert("✅ Simpanan wajib berhasil disimpan");
      router.push("/dashboard/anggota-shu/simpanan/wajib");
    } catch (error: any) {
      alert(`❌ ${error.message || "Terjadi kesalahan"}`);
    } finally {
      setLoading(false);
    }
  }

  const valid = Boolean(anggotaId && akunKas && bulanDipilih);

  /* ================= RENDER ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Simpanan Wajib"
        subtitle="Pembayaran rutin & monitoring tunggakan anggota"
        icon={<Wallet size={24} />}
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

      <GlassCard className="p-6 pt-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* ================= KIRI ================= */}
          <div className="lg:col-span-4 space-y-4">
            <AutoCompleteInput
              label="Anggota"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/lookup/wajib`}
              value={anggotaId}
              displayValue={anggotaName}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                setAnggotaId(v);
                setAnggotaName(item?.name || "");
                setAnggota(item as AnggotaLookup);
              }}
            />

            {!anggota ? (
              <div className="rounded-2xl border border-dashed p-6 text-center">
                Pilih anggota untuk melihat status
              </div>
            ) : (
              <AnggotaIdentityCard
                nama={anggota.name}
                kode={anggota.code}
                nik={anggota.nik}
                email={anggota.email}
                noHp={anggota.no_hp}
                alamat={anggota.alamat}
                foto={anggota.foto}
              />
            )}
            {/* ================= RIWAYAT ================= */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold">
                  Riwayat Simpanan Wajib
                </div>
                {riwayat.length > 0 && (
                  <div className="text-xs text-muted-foreground">
                    Total Periode: {riwayat.length}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 max-h-72 overflow-y-auto">
                {riwayat.map((r) => (
                  <div
                    key={r.periode}
                    className="
                      rounded-xl border p-4
                      flex items-center justify-between
                      bg-white dark:bg-neutral-900
                    "
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {r.periode}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Nominal: Rp {Number(r.nominal || 0).toLocaleString("id-ID")}
                      </span>
                    </div>

                    {r.status === "LUNAS" ? (
                      <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold">
                        <CheckCircle2 size={16} />
                        Lunas
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-amber-600 text-xs font-semibold">
                        <AlertTriangle size={16} />
                        Tunggak
                      </span>
                    )}
                  </div>
                ))}

                {riwayat.length === 0 && (
                  <div
                    className="
                      col-span-full
                      rounded-xl border border-dashed
                      p-6 text-center
                      text-sm text-muted-foreground
                    "
                  >
                    Belum ada riwayat simpanan wajib untuk anggota ini
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ================= KANAN — FORM TRANSAKSI (SERASI) ================= */}
          <div className="lg:col-span-8 space-y-6">

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* ================= KIRI — INPUT ================= */}
              <div className="space-y-4">

                {/* Tanggal */}
                <DatePicker
                  label="Tanggal Transaksi"
                  value={tanggal}
                  onChange={(v) =>
                    setTanggal(dayjs(v).format("YYYY-MM-DD"))
                  }
                />

                {/* Akun Kas */}
                <SelectPremium
                  label="Akun Kas / Bank"
                  value={akunKas}
                  onChange={setAkunKas}
                  options={akunKasOptions}
                />

                {/* Periode */}
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Periode Dibayar
                  </label>
                  <input
                    type="month"
                    value={bulanDipilih}
                    onChange={(e) => setBulanDipilih(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2"
                  />
                </div>
              </div>

              {/* ================= KANAN — NOMINAL WAJIB ================= */}
              <div
                className="
                  rounded-2xl p-4
                  border-2 border-indigo-400/70
                  bg-gradient-to-br from-indigo-50/80 to-indigo-100/60
                  dark:from-indigo-900/30 dark:to-indigo-800/20
                  shadow-md
                  flex flex-col justify-between
                "
              >
                <span className="text-xs font-semibold uppercase tracking-widest text-indigo-700 dark:text-indigo-300">
                  Nominal Setoran
                </span>

                {bulanDipilih === dayjs().format("YYYY-MM") ? (
                  // bulan aktif → auto
                  <span className="text-2xl font-extrabold">
                    Rp {nominalWajib.toLocaleString("id-ID")}
                  </span>
                ) : (
                  // bulan lain → manual
                  <TextInput
                    label="Jumlah Dibayar"
                    placeholder="Rp. 100.000"
                    value={
                      nominalManual
                        ? `Rp ${nominalManual.toLocaleString("id-ID")}`
                        : ""
                    }
                    onChange={(value) => {
                      const raw = String(value).replace(/[^\d]/g, "");
                      setNominalManual(Number(raw));
                    }}
                    inputMode="numeric"
                    className="text-xl font-bold placeholder:text-gray-400"
                  />
                )}


                <span className="text-xs text-indigo-600/80 dark:text-indigo-400/70">
                  Simpanan Wajib • Rutin Bulanan
                </span>
              </div>
            </div>

            {/* Catatan */}
            <TextAreaInput
              label="Catatan (Opsional)"
              value={catatan}
              onChange={setCatatan}
            />
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <ActionButton
            icon={CheckCircle2}
            loading={loading}
            disabled={!valid}
            onClick={handleSubmit}
          >
            Simpan Pembayaran
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}
