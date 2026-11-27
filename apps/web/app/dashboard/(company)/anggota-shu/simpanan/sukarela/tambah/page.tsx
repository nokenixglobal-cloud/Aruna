//=======================================================================
// apps\web\app\dashboard\anggota-shu\simpanan\sukarela\tambah\page.tsx
//=======================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import {
  Wallet,
  ArrowLeft,
  Check,
  History,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";
import GlassCard from "@/components/ui/cards/GlassCard";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import AnggotaIdentityCard from "@/components/company/koperasi/AnggotaIdentityCard";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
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

type RiwayatSukarela = {
  tanggal: string;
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

  const [nominal, setNominal] = useState<number>(0);
  const [tanggal, setTanggal] = useState(dayjs().format("YYYY-MM-DD"));
  const [catatan, setCatatan] = useState("");

  const [saldoSukarela, setSaldoSukarela] = useState<number>(0);
  const [riwayat, setRiwayat] = useState<RiwayatSukarela[]>([]);

  /* ================= FETCH MASTER ================= */

  useEffect(() => {
    async function fetchMaster() {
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

  /* ================= FETCH SALDO & RIWAYAT ================= */

  useEffect(() => {
    if (!anggotaId) return;

    // saldo
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/anggota/${anggotaId}/saldo`,
      { credentials: "include" }
    )
      .then((r) => r.json())
      .then((r) => setSaldoSukarela(Number(r.saldo_sukarela || 0)));

    // riwayat singkat
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/anggota/${anggotaId}`,
      { credentials: "include" }
    )
      .then((r) => r.json())
      .then((rows) => {
        const filtered = Array.isArray(rows)
          ? rows
              .filter((x) => x.jenis_simpanan === "sukarela")
              .slice(0, 5)
          : [];
        setRiwayat(filtered);
      });
  }, [anggotaId]);

  /* ================= SUBMIT ================= */

  async function handleSubmit() {
    if (!anggotaId || !akunKas || nominal <= 0) return;

    setLoading(true);
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            anggota_id: anggotaId,
            jenis_simpanan: "sukarela",
            debit: nominal,
            kredit: 0,
            cash_account_id: akunKas,
            tanggal,
            keterangan: catatan,
          }),
        }
      );

      router.push("/dashboard/anggota-shu/simpanan/sukarela");
    } finally {
      setLoading(false);
    }
  }

  const valid = Boolean(anggotaId && akunKas && nominal > 0);

  /* ================= RENDER ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Simpanan Sukarela"
        subtitle="Setoran fleksibel, saldo real-time"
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
                const data = item as AnggotaLookup;

                setAnggotaId(v ?? null);
                setAnggotaName(data?.name || "");
                setAnggota(data);
              }}

            />
            {!anggota ? (
              <div className="rounded-2xl border border-dashed p-6 text-center">
                Pilih anggota untuk melihat identitas & saldo
              </div>
            ) : (
              <>
                <AnggotaIdentityCard
                  nama={anggota.name}
                  kode={anggota.code}
                  nik={anggota.nik}
                  email={anggota.email}
                  noHp={anggota.no_hp}
                  alamat={anggota.alamat}
                  foto={anggota.foto}
                />

                <div className="rounded-2xl border p-4 bg-indigo-50/60">
                  <div className="text-xs text-muted-foreground">
                    Saldo Sukarela Saat Ini
                  </div>
                  <div className="text-xl font-bold text-indigo-700">
                    Rp {saldoSukarela.toLocaleString("id-ID")}
                  </div>
                </div>
              </>
            )}
            {/* ================= RIWAYAT ================= */}
            <div className="mt-8">
              <div className="flex items-center gap-2 text-sm font-semibold mb-3">
                <History size={16} />
                Riwayat Terakhir
              </div>

              {riwayat.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  Belum ada transaksi sukarela
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {riwayat.map((r, i) => (
                    <div
                      key={i}
                      className="rounded-xl border p-4 flex justify-between"
                    >
                      <span>
                        {dayjs(r.tanggal).format("DD MMM YYYY")}
                      </span>
                      <span className="font-medium">
                        Rp {Number(r.nominal).toLocaleString("id-ID")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>            
          </div>

          {/* ================= KANAN ================= */}
          <div className="lg:col-span-8 space-y-6">
            <DatePicker
              label="Tanggal Transaksi"
              value={tanggal}
              onChange={(v) =>
                setTanggal(dayjs(v).format("YYYY-MM-DD"))
              }
            />

            <SearchableSelect
              label="Akun Kas / Bank"
              value={akunKas}
              onChange={(v) => setAkunKas(v as string)}
              options={akunKasOptions}
            />

          <TextInput
            label="Nominal Setoran"
            type="text"
            value={nominal.toLocaleString("id-ID")}
            onChange={(v) => {
              const raw = String(v).replace(/\D/g, "");
              setNominal(Number(raw));
            }}
          />
            <TextAreaInput
              label="Catatan (Opsional)"
              value={catatan}
              onChange={setCatatan}
            />
          </div>
        </div>

        <TotalsSection
          className="mt-8"
          items={[
            { label: "Jenis", value: "Simpanan Sukarela" },
            { label: "Sifat", value: "Fleksibel" },
            { label: "Dampak SHU", value: "Aktif" },
          ]}
        />

        <div className="flex justify-end mt-6">
          <ActionButton
            icon={Check}
            loading={loading}
            disabled={!valid}
            onClick={handleSubmit}
          >
            Simpan Transaksi
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}
