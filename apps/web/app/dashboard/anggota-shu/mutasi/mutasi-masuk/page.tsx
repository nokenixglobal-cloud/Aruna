//==========================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\mutasi\mutasi-masuk\page.tsx
//==========================================================================

"use client";

import { useState } from "react";
import {
  UserPlus,
  Save,
  Send,
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TotalsSection from "@/components/ui/common/TotalsSection";
import StatusPill from "@/components/ui/common/StatusPill";

type CalonAnggotaItem = {
  id: string;
  nama: string;
  nomor_anggota?: string;
};

export default function MutasiMasukPage() {
  const router = useRouter();

  const [anggotaId, setAnggotaId] = useState<string | null>(null);
  const [anggotaLabel, setAnggotaLabel] = useState("");
  const [tanggalEfektif, setTanggalEfektif] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [sumber, setSumber] = useState<string>("");
  const [keterangan, setKeterangan] = useState("");

  const [draftId, setDraftId] = useState<string | null>(null);

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Mutasi Anggota Masuk"
        subtitle="Registrasi dan aktivasi anggota koperasi"
        icon={<UserPlus size={20} />}
        className="mt-8"
        actions={
          <ActionButton
            icon={ArrowLeft}
            variant="secondary"
            size="sm"
            onClick={() =>
              router.push("/dashboard/anggota-shu/mutasi")
            }
          >
            Kembali
          </ActionButton>
        }
      />

      <GlassCard>
        {draftId && (
          <div className="mb-4">
            <StatusPill status="draft" />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* ================= LEFT COLUMN ================= */}
          <div className="space-y-4">
            <AutoCompleteInput
              label="Calon Anggota"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/koperasi/calon-anggota`}
              value={anggotaId}
              displayValue={anggotaLabel}
              valueKey="id"
              labelKey="nama"
              onChange={(id, item) => {
                const a = item as CalonAnggotaItem;

                setAnggotaId(id);
                setAnggotaLabel(
                  a ? a.nama : ""
                );
              }}
            />

            {/* TANGGAL & SUMBER — 1 ROW */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DatePicker
                label="Tanggal Efektif Masuk"
                value={tanggalEfektif}
                onChange={(v) => v && setTanggalEfektif(v)}
              />

              <SelectDropdown
                label="Sumber Keanggotaan"
                options={[
                  { label: "Pendaftaran Mandiri", value: "mandiri" },
                  { label: "Rekomendasi Anggota", value: "rekomendasi" },
                  { label: "Program Khusus", value: "program" },
                ]}
                value={sumber}
                onChange={(v) => setSumber(v as string)}
              />
            </div>

            <TextAreaInput
              label="Keterangan Tambahan"
              value={keterangan}
              onChange={setKeterangan}
            />
          </div>

          {/* ================= RIGHT COLUMN ================= */}
          <div>
            <div className="rounded-xl border bg-slate-50 dark:bg-slate-900 p-5">
              <div className="text-sm font-semibold mb-4">
                Informasi Keanggotaan
              </div>

              <TotalsSection
                items={[
                  {
                    label: "Status Awal",
                    value: "Aktif",
                  },
                  {
                    label: "Hak SHU",
                    value: "Mulai periode berjalan",
                  },
                ]}
              />
            </div>

            <div className="mt-6 rounded-xl border border-blue-300 bg-blue-50 p-4 text-blue-800">
              <div className="font-semibold">
                Catatan Mutasi Masuk
              </div>
              <ul className="text-sm list-disc ml-5 mt-2 space-y-1">
                <li>Anggota diaktifkan per tanggal efektif</li>
                <li>Hak & kewajiban mulai berlaku</li>
                <li>Data siap diaudit</li>
              </ul>
            </div>
          </div>
        </div>

        {/* ACTION */}
        <div className="flex justify-end gap-2 mt-8">
          <ActionButton
            icon={Save}
            variant="secondary"
            className="w-40 justify-center"
          >
            Simpan Draf
          </ActionButton>

          <ActionButton
            icon={Send}
            variant="primary"
            className="w-48 justify-center"
          >
            Ajukan Mutasi Masuk
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}
