//=======================================================================
// apps\web\app\dashboard\anggota-shu\simpanan\berjangka\tambah\page.tsx
//=======================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { Lock, ArrowLeft, Check } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";
import GlassCard from "@/components/ui/cards/GlassCard";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function Page() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [anggotaId, setAnggotaId] = useState<string | null>(null);
  const [anggotaName, setAnggotaName] = useState("");

  const [akunKas, setAkunKas] = useState<string | undefined>(undefined);
  const [akunKasOptions, setAkunKasOptions] = useState<any[]>([]);

  const [nominal, setNominal] = useState<number>(0);
  const [tenor, setTenor] = useState<number>(3); // bulan
  const [bunga, setBunga] = useState<number>(0); // %
  const [tanggalMulai, setTanggalMulai] = useState(dayjs().format("YYYY-MM-DD"));
  const [tanggalJatuhTempo, setTanggalJatuhTempo] = useState<string>("");
  const [catatan, setCatatan] = useState("");

  /* ================= FETCH MASTER ================= */

  useEffect(() => {
    async function fetchMaster() {
      // Akun kas / bank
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

  /* ================= CALCULATED ================= */

  useEffect(() => {
    if (!tanggalMulai || !tenor) {
      setTanggalJatuhTempo("");
      return;
    }

    setTanggalJatuhTempo(
      dayjs(tanggalMulai).add(tenor, "month").format("YYYY-MM-DD")
    );
  }, [tanggalMulai, tenor]);

  const estimasiBunga =
    nominal > 0 && bunga > 0
      ? Math.round((nominal * bunga * tenor) / 100 / 12)
      : 0;

  const totalAkhir = nominal + estimasiBunga;

  /* ================= SUBMIT ================= */

  async function handleSubmit() {
    if (!anggotaId || !akunKas || nominal <= 0 || tenor <= 0) return;

    setLoading(true);
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/berjangka`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            anggota_id: anggotaId,
            akun_kas_id: akunKas,
            nominal,
            tenor_bulan: tenor,
            bunga_persen: bunga,
            tanggal_mulai: tanggalMulai,
            tanggal_jatuh_tempo: tanggalJatuhTempo,
            keterangan: catatan,
          }),
        }
      );

      router.push("/dashboard/anggota-shu/simpanan/berjangka");
    } finally {
      setLoading(false);
    }
  }

  const isValid =
    anggotaId &&
    akunKas &&
    nominal > 0 &&
    tenor > 0 &&
    tanggalMulai &&
    tanggalJatuhTempo;

  /* ================= RENDER ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Simpanan Berjangka"
        subtitle="Simpanan terkunci dengan tenor & imbal hasil"
        icon={<Lock size={24} />}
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
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <AutoCompleteInput
            label="Anggota"
            fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota`}
            value={anggotaId}
            displayValue={anggotaName}
            valueKey="id"
            labelKey="nama"
            onChange={(v, item) => {
              setAnggotaId(v ?? null);
              setAnggotaName(item?.nama || "");
            }}
          />

          <SearchableSelect
            label="Akun Kas / Bank"
            value={akunKas}
            onChange={(v) => setAkunKas(v as string)}
            options={akunKasOptions}
          />

          <TextInput
            label="Nominal Simpanan (Rp)"
            value={nominal.toLocaleString("id-ID")}
            onChange={(v) => {
              const raw = String(v).replace(/\./g, "").replace(/[^0-9]/g, "");
              setNominal(Number(raw || 0));
            }}
          />

          <TextInput
            label="Tenor (Bulan)"
            type="number"
            value={tenor}
            onChange={(v) => setTenor(Number(v || 0))}
          />

          <TextInput
            label="Bunga (% per tahun)"
            type="number"
            value={bunga}
            onChange={(v) => setBunga(Number(v || 0))}
          />

          <DatePicker
            label="Tanggal Mulai"
            value={tanggalMulai}
            onChange={(v: any) =>
              setTanggalMulai(dayjs(v).format("YYYY-MM-DD"))
            }
          />

          <div className="flex items-center justify-between border rounded-xl p-4 md:col-span-2">
            <span className="text-sm text-slate-500">
              Tanggal Jatuh Tempo
            </span>
            <span className="font-semibold">
              {tanggalJatuhTempo || "-"}
            </span>
          </div>
        </div>

        <div className="mt-4">
          <TextAreaInput
            label="Catatan (Opsional)"
            value={catatan}
            onChange={setCatatan}
          />
        </div>

        <TotalsSection
          className="mt-6"
          items={[
            { label: "Estimasi Bunga", value: `Rp ${estimasiBunga.toLocaleString("id-ID")}` },
            { label: "Total Akhir", value: `Rp ${totalAkhir.toLocaleString("id-ID")}` },
            { label: "Status Dana", value: "Terkunci sampai jatuh tempo" },
          ]}
        />

        <div className="flex justify-end mt-6">
          <ActionButton
            variant="secondary"
            icon={Check}
            loading={loading}
            disabled={!isValid}
            onClick={handleSubmit}
          >
            Simpan Simpanan Berjangka
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}
