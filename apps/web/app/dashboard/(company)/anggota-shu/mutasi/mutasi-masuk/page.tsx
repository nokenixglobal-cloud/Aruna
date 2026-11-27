//================================================================
// apps\web\app\dashboard\anggota-shu\mutasi\mutasi-masuk\page.tsx
//================================================================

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
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TotalsSection from "@/shared/unit-features/penjualan/components/TotalsSection";
import StatusPill from "@/components/ui/common/StatusPill";
import BaseModal from "@/components/modals/BaseModal";

type CalonAnggotaItem = {
  id: string;
  name: string;
  code?: string;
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
  const [draftStatus, setDraftStatus] = useState<"draft" | "pending" | "approved" | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  const handleSimpanDraf = async () => {
    if (!anggotaId) {
      setModalTitle("Anggota belum dipilih");
      setModalMessage("Pilih anggota nonaktif yang akan diaktifkan.");
      setModalOpen(true);
      return;
    }
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota-mutasi/draft`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          anggota_id: anggotaId,
          jenis_mutasi: "masuk",
          status_sebelum: "pasif",
          status_sesudah: "aktif",
          tanggal_efektif: tanggalEfektif,
          sumber_mutasi: sumber || "manual",
          keterangan,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Gagal menyimpan draf mutasi masuk.");
      setDraftId(data.id);
      setDraftStatus("draft");
      setModalTitle("Draf tersimpan");
      setModalMessage("Draf mutasi masuk tersimpan. Ajukan untuk diproses sesuai konfigurasi approval.");
    } catch (error) {
      setModalTitle("Draf gagal disimpan");
      setModalMessage(error instanceof Error ? error.message : "Terjadi gangguan koneksi server.");
    }
    setModalOpen(true);
  };

  const handleAjukanMutasi = async () => {
    if (!draftId || draftStatus !== "draft") return;
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota-mutasi/${draftId}/submit`, {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Pengajuan mutasi masuk gagal diproses.");
      const status = data.status_approval ?? (data.required ? "pending" : "approved");
      setDraftStatus(status);
      setModalTitle(status === "approved" ? "Mutasi masuk diproses" : "Pengajuan dikirim");
      setModalMessage(data.message || (status === "approved"
        ? "Status anggota telah diaktifkan karena approval tidak diwajibkan."
        : "Pengajuan mutasi masuk menunggu persetujuan."));
    } catch (error) {
      setModalTitle("Pengajuan gagal");
      setModalMessage(error instanceof Error ? error.message : "Terjadi gangguan koneksi server.");
    }
    setModalOpen(true);
  };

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
            <StatusPill status={draftStatus ?? "draft"} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* ================= LEFT COLUMN ================= */}
          <div className="space-y-4">
            <AutoCompleteInput
              label="Anggota Nonaktif"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/lookup/belum-aktif`}
              value={anggotaId}
              displayValue={anggotaLabel}
              valueKey="id"
              labelKey="name"
              onChange={(id, item) => {
                const a = item as CalonAnggotaItem;

                setAnggotaId(id ?? null);
                setAnggotaLabel(
                  a ? `${a.name}${a.code ? ` • ${a.code}` : ""}` : ""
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

              <SearchableSelect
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
            disabled={!anggotaId || !!draftId}
            onClick={handleSimpanDraf}
          >
            Simpan Draf
          </ActionButton>

          <ActionButton
            icon={Send}
            variant="primary"
            className="w-48 justify-center"
            disabled={!draftId || draftStatus !== "draft"}
            onClick={handleAjukanMutasi}
          >
            Ajukan Mutasi Masuk
          </ActionButton>
        </div>
      </GlassCard>

      <BaseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        footer={<ActionButton variant="primary" className="w-32 justify-center" onClick={() => setModalOpen(false)}>Tutup</ActionButton>}
      >
        <div>{modalMessage}</div>
      </BaseModal>
    </div>
  );
}
