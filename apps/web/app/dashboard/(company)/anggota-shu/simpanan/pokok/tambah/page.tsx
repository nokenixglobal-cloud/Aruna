//==================================================================
// apps\web\app\dashboard\anggota-shu\simpanan\pokok\tambah\page.tsx
//==================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { Wallet, ArrowLeft, Check, CheckCircle2 } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";
import GlassCard from "@/components/ui/cards/GlassCard";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import AnggotaIdentityCard from "@/components/company/koperasi/AnggotaIdentityCard";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import ActionButton from "@/components/ui/buttons/ActionButton";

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

export default function Page() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [anggotaId, setAnggotaId] = useState<string | null>(null);
  const [anggotaName, setAnggotaName] = useState("");

  const [akunKas, setAkunKas] = useState<string | undefined>(undefined);
  const [akunKasOptions, setAkunKasOptions] = useState<any[]>([]);
  const [anggotaSelected, setAnggotaSelected] = useState<AnggotaLookup | null>(null);


  const [nominalPokok, setNominalPokok] = useState<number>(0);
  const [tanggal, setTanggal] = useState(dayjs().format("YYYY-MM-DD"));
  const [catatan, setCatatan] = useState("");

  /* ================= FETCH MASTER ================= */

  useEffect(() => {
    async function fetchMaster() {
      // pengaturan simpanan
      const s = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/pengaturan-simpanan`,
        { credentials: "include" }
      ).then((r) => r.json());

      setNominalPokok(Number(s?.simpanan_pokok || 0));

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

  /* ================= SUBMIT ================= */

  async function handleSubmit() {
    if (!anggotaId || !akunKas || nominalPokok <= 0) return;

    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/pokok`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            anggota_id: anggotaId,
            akun_kas_id: akunKas,
            nominal: nominalPokok,
            tanggal,
            keterangan: catatan,
          }),
        }
      );

      // ✅ AMBIL PESAN ERROR DARI BACKEND
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(
          err?.message || "Gagal menyimpan simpanan pokok"
        );
      }

      alert("✅ Simpanan pokok berhasil disimpan");
      router.push("/dashboard/anggota-shu/simpanan/pokok");
    } catch (err: any) {
      alert(`❌ ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  /* ================= VALIDATION ================= */

  const valid = Boolean(anggotaId && akunKas && nominalPokok > 0);

  /* ================= RENDER ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Simpanan Pokok"
        subtitle="Transaksi setoran simpanan pokok anggota"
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
        {/* ===== GRID UTAMA ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">

          {/* =====================================================
              KOLOM KIRI — IDENTITAS ANGGOTA (STICKY)
          ===================================================== */}
          <div className="lg:col-span-4">
            <div className="space-y-4">

              {/* Pilih Anggota */}
              <AutoCompleteInput
                label="Anggota"
                fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/lookup/belum-aktif`}
                value={anggotaId}
                displayValue={anggotaName}
                valueKey="id"
                labelKey="name"
                onChange={(v, item) => {
                  setAnggotaId(v ?? null);
                  setAnggotaName(item?.name || "");
                  setAnggotaSelected(item as AnggotaLookup | null);
                }}
              />

              {/* Placeholder / Identity Card */}
              {!anggotaSelected ? (
                <div
                  className="
                    rounded-2xl border border-dashed
                    border-neutral-300 dark:border-neutral-700
                    p-6 text-center
                    bg-neutral-50/60 dark:bg-neutral-900/40
                  "
                >
                  <div className="text-base font-semibold mb-1">
                    Identitas Anggota / Member
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Pilih anggota untuk menampilkan identitas lengkap
                  </div>
                </div>
              ) : (
                <AnggotaIdentityCard
                  nama={anggotaSelected.name}
                  kode={anggotaSelected.code}
                  nik={anggotaSelected.nik}
                  email={anggotaSelected.email}
                  noHp={anggotaSelected.no_hp}
                  alamat={anggotaSelected.alamat}
                  foto={anggotaSelected.foto}
                />
              )}
            </div>
          </div>

          {/* =====================================================
              KOLOM KANAN — FORM TRANSAKSI (IMBANG)
          ===================================================== */}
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
                <SearchableSelect
                  label="Akun Kas / Bank"
                  value={akunKas}
                  onChange={(v) => setAkunKas(v as string)}
                  options={akunKasOptions}
                />
              </div>

              {/* ================= KANAN — NOMINAL (SAKRAL) ================= */}
              <div
                className="
                  relative
                  rounded-2xl p-4
                  border-2 border-emerald-400/80
                  bg-gradient-to-br from-emerald-50/90 to-emerald-100/70
                  dark:from-emerald-900/40 dark:to-emerald-800/20
                  shadow-lg
                  flex flex-col justify-center items-center
                  text-center
                "
              >
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
                  Nominal Setoran
                </span>

                <span className="mt-2 text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  Rp {nominalPokok.toLocaleString("id-ID")}
                </span>

                <span className="mt-2 text-xs text-emerald-600/80 dark:text-emerald-400/70">
                  Simpanan Pokok • Sekali Bayar • Terkunci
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

        {/* =====================================================
            ACTION
        ===================================================== */}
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
