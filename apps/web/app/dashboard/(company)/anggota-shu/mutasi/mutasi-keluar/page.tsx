//=================================================================
// apps\web\app\dashboard\anggota-shu\mutasi\mutasi-keluar\page.tsx
//=================================================================

"use client";

import { useEffect, useState } from "react";
import {
  UserMinus,
  Save,
  Send,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";


import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import BaseModal from "@/components/modals/BaseModal";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TotalsSection from "@/shared/unit-features/penjualan/components/TotalsSection";
import BukuSimpanan from "@/components/company/koperasi/BukuSimpanan";
import StatusPill from "@/components/ui/common/StatusPill";

type Summary = {
  total_simpanan: number;
  shu_berjalan: number;
};

type AnggotaItem = {
  id: string;
  nama: string;
  nomor_anggota: string;
  status?: "aktif" | "pasif" | "keluar";
};

export default function MutasiKeluarPage() {
  const router = useRouter();
  const [anggotaId, setAnggotaId] = useState<string | null>(null);
  const [anggotaLabel, setAnggotaLabel] = useState("");
  const [tanggalEfektif, setTanggalEfektif] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [alasan, setAlasan] = useState<string>("");
  const [keterangan, setKeterangan] = useState("");
  const [summary, setSummary] = useState<Summary | null>(null);

  const [acknowledged, setAcknowledged] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);

  const [hasDraft, setHasDraft] = useState(false);
  const [draftStatus, setDraftStatus] = useState<
    "draft" | "pending" | "approved" | "rejected" | null
  >(null);
  const [draftInfo, setDraftInfo] = useState<string | null>(null);
  const isLocked = hasDraft && draftStatus === "pending";

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalMessage, setModalMessage] = useState("");


  /* =========================
   * FETCH SUMMARY
   * ========================= */
  useEffect(() => {
    if (!anggotaId) {
      setSummary(null);
      return;
    }

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/${anggotaId}/summary-shu`,
      { credentials: "include" }
    )
      .then((r) => r.json())
      .then(setSummary)
      .catch(() => setSummary(null));
  }, [anggotaId]);

  const handleSimpanDraf = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota-mutasi/draft`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            anggota_id: anggotaId,
            jenis_mutasi: "keluar",
            status_sebelum: "aktif",
            status_sesudah: "keluar",
            tanggal_efektif: tanggalEfektif,
            alasan,
            keterangan,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setModalType("error");
        setModalMessage(
          data.message || "Gagal menyimpan draf mutasi keluar."
        );
        setModalOpen(true);
        return;
      }

      setDraftId(data.id);
      setDraftStatus("draft");
      setHasDraft(true);

      setModalType("success");
      setModalMessage(
        "Draf mutasi keluar berhasil disimpan. Silakan ajukan mutasi untuk melanjutkan proses persetujuan."
      );
      setModalOpen(true);
    } catch {
      setModalType("error");
      setModalMessage("Terjadi gangguan koneksi server.");
      setModalOpen(true);
    }
  };



  const handleAjukanMutasi = async () => {
    if (!draftId) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota-mutasi/${draftId}/submit`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setModalType("error");
        setModalMessage(
          data.message || "Pengajuan mutasi keluar gagal diproses."
        );
        setModalOpen(true);
        return;
      }

      const nextStatus = data.status_approval ?? (data.required ? "pending" : "approved");
      setDraftStatus(nextStatus);
      setModalType("success");
      setModalMessage(data.message || (nextStatus === "approved"
        ? "Mutasi keluar diproses langsung karena approval tidak diaktifkan. Status anggota telah diperbarui."
        : "Pengajuan mutasi keluar dikirim dan menunggu persetujuan. Selama proses ini berlangsung, data mutasi tidak dapat diubah."));
      setModalOpen(true);
    } catch {
      setModalType("error");
      setModalMessage("Terjadi gangguan koneksi server.");
      setModalOpen(true);
    }
  };


  const handleBatalkanDraf = async () => {
    if (!draftId) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota-mutasi/${draftId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!res.ok) {
        const data = await res.json();
        setModalType("error");
        setModalMessage(data.message || "Gagal membatalkan draf mutasi.");
        setModalOpen(true);
        return;
      }

      // reset state
      setDraftId(null);
      setDraftStatus(null);
      setHasDraft(false);
      setDraftInfo(null);

      setModalType("success");
      setModalMessage("Draf mutasi berhasil dibatalkan.");
      setModalOpen(true);
    } catch {
      setModalType("error");
      setModalMessage("Terjadi gangguan koneksi server.");
      setModalOpen(true);
    }
  };

  
  /* =========================
   * RENDER
   * ========================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Mutasi Anggota Keluar"
        subtitle="Finalisasi keanggotaan dan hak finansial anggota"
        icon={<UserMinus size={20} />}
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
          {/* ================= LEFT COLUMN ================= */}
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-semibold">Anggota</label>

              {draftStatus && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">
                    Status Saat Ini
                  </span>
                  <StatusPill status={draftStatus} />
                </div>
              )}


            </div>
            <AutoCompleteInput
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota`}
              value={anggotaId}
              displayValue={anggotaLabel}
              valueKey="id"
              labelKey="nama"
              onChange={async (id, item) => {
                const a = item as AnggotaItem;

                setAnggotaId(id ?? null);
                setAnggotaLabel(a ? `${a.nama} • ${a.nomor_anggota}` : "");

                if (!id) return;

                const res = await fetch(
                  `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota-mutasi/check-draft/${id}`,
                  { credentials: "include" }
                );

                const data = await res.json();

                setHasDraft(data.hasDraft);
                setDraftInfo(data.message);

                if (data.hasDraft) {
                  setDraftId(data.draftId);
                  setDraftStatus(data.status); // draft | pending
                } else {
                  setDraftId(null);
                  setDraftStatus(null);
                }
              }}
            />

            {hasDraft && (
              <div className="mt-3 rounded-xl border border-yellow-400 bg-yellow-50 px-4 py-3 text-yellow-800">
                <div className="font-semibold">⚠️ Draf Mutasi Keluar Aktif</div>
                <div className="text-sm">{draftInfo}</div>
              </div>
            )}

            {/* TANGGAL & ALASAN — 1 ROW */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DatePicker
                label="Tanggal Efektif Keluar"
                value={tanggalEfektif}
                disabled={isLocked}
                onChange={(v) => v && setTanggalEfektif(v)}
              />

              <SearchableSelect
                label="Alasan Keluar"
                options={[
                  { label: "Mengundurkan Diri", value: "mengundurkan_diri" },
                  { label: "Meninggal Dunia", value: "meninggal" },
                  { label: "Diberhentikan", value: "diberhentikan" },
                  { label: "Lainnya", value: "lainnya" },
                ]}
                value={alasan}
                disabled={isLocked}
                onChange={(v) => setAlasan(v as string)}
              />
            </div>

            <TextAreaInput
              label="Keterangan Tambahan"
              value={keterangan}
              disabled={isLocked}
              onChange={setKeterangan}
            />
              {/* PERINGATAN */}
              <div className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
                <div className="flex gap-2 items-start">
                  <AlertTriangle className="mt-1" />
                  <div>
                    <div className="font-semibold">
                      Konsekuensi Mutasi Keluar
                    </div>
                    <ul className="text-sm list-disc ml-5 mt-2 space-y-1">
                      <li>Keanggotaan dinonaktifkan permanen</li>
                      <li>Hak suara dan partisipasi dihentikan</li>
                      <li>SHU & simpanan difinalisasi</li>
                      <li>Data dikunci untuk audit</li>
                    </ul>
                  </div>
                </div>
              </div>     
          </div>


          {/* ================= RIGHT COLUMN ================= */}
          <div>
            {/* ================= RIGHT COLUMN ================= */}
            <div>
              {anggotaId ? (
                <BukuSimpanan anggotaId={anggotaId} />
              ) : (
                <div className="rounded-xl border bg-slate-50 p-5 text-sm text-slate-500">
                  Pilih anggota untuk melihat buku simpanan
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ACTION */}

{/* ACTION */}
<div className="flex justify-end gap-2 mt-8">

  {/* 🔴 BATALKAN DRAF */}
  {draftStatus === "draft" && (
    <ActionButton
      variant="secondary"
      className="w-40 justify-center"
      onClick={handleBatalkanDraf}
    >
      Batalkan Draf
    </ActionButton>
  )}

  <ActionButton
    icon={Save}
    variant="secondary"
    className="w-40 justify-center"
    disabled={hasDraft}
    onClick={handleSimpanDraf}
  >
    Simpan Draf
  </ActionButton>

  <ActionButton
    icon={Send}
    variant="danger"
    className="w-48 justify-center"
    disabled={!draftId || draftStatus !== "draft"}
    onClick={handleAjukanMutasi}
  >
    Ajukan Mutasi Keluar
  </ActionButton>


        </div>
      </GlassCard>

<BaseModal
  open={modalOpen}
  onClose={() => setModalOpen(false)}
  title={
    modalType === "success"
      ? "Pengajuan Mutasi Keluar Berhasil"
      : "Pengajuan Mutasi Keluar Gagal"
  }
  footer={
    <ActionButton
      variant="primary"
      className="w-32 justify-center"
      onClick={() => setModalOpen(false)}
    >
      Tutup
    </ActionButton>
  }
>
  <div
    className={
      modalType === "success"
        ? "text-green-700 dark:text-green-400"
        : "text-red-700 dark:text-red-400"
    }
  >
    {modalMessage}
  </div>
</BaseModal>

    </div>
  );
}
