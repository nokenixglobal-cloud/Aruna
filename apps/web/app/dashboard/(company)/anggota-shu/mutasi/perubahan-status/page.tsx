//====================================================================
// apps\web\app\dashboard\anggota-shu\mutasi\perubahan-status\page.tsx
//====================================================================

"use client";

import { useState } from "react";
import {
  UserCog,
  Save,
  Send,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import BaseModal from "@/components/modals/BaseModal";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TotalsSection from "@/shared/unit-features/penjualan/components/TotalsSection";
import StatusPill from "@/components/ui/common/StatusPill";

type AnggotaItem = {
  id: string;
  nama: string;
  nomor_anggota: string;
  status?: "aktif" | "pasif" | "nonaktif" | "keluar";
};

export default function PerubahanStatusPage() {
  const router = useRouter();

  const [anggotaId, setAnggotaId] = useState<string | null>(null);
  const [anggotaLabel, setAnggotaLabel] = useState("");
  const [statusSaatIni, setStatusSaatIni] =
    useState<AnggotaItem["status"]>();
  const [statusBaru, setStatusBaru] =
    useState<AnggotaItem["status"]>();
  const [keterangan, setKeterangan] = useState("");

  const [hasDraft, setHasDraft] = useState(false);
  const [draftStatus, setDraftStatus] = useState<"draft" | "pending" | "approved" | "rejected" | null>(null);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalMessage, setModalMessage] = useState("");


	const [tanggalEfektif, setTanggalEfektif] = useState(
		new Date().toISOString().slice(0, 10)
	);
		

  const [draftId, setDraftId] = useState<string | null>(null);

const handleSimpanDraf = async () => {
  if (!anggotaId || !statusBaru) return;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota-mutasi/draft`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          anggota_id: anggotaId,
          jenis_mutasi: "perubahan_status",
          status_sebelum: statusSaatIni,
          status_sesudah: statusBaru,
          tanggal_efektif: tanggalEfektif,
          keterangan,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      setModalType("error");
      setModalMessage(data.message || "Gagal menyimpan draf perubahan status.");
      setModalOpen(true);
      return;
    }

    setDraftId(data.id);
    setHasDraft(true);
    setDraftStatus("draft");

    setModalType("success");
    setModalMessage(
      "Draf perubahan status berhasil disimpan. Silakan ajukan untuk melanjutkan proses persetujuan."
    );
    setModalOpen(true);
  } catch {
    setModalType("error");
    setModalMessage("Terjadi gangguan koneksi server.");
    setModalOpen(true);
  }
};


const handleAjukanPerubahanStatus = async () => {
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
        data.message || "Pengajuan perubahan status gagal diproses."
      );
      setModalOpen(true);
      return;
    }

    const nextStatus = data.status_approval ?? (data.required ? "pending" : "approved");
    setDraftStatus(nextStatus);
    setModalType("success");
    setModalMessage(data.message || (nextStatus === "approved"
      ? "Perubahan status diproses langsung karena approval tidak diaktifkan."
      : "Pengajuan perubahan status berhasil dikirim dan menunggu persetujuan."));
    setModalOpen(true);
  } catch {
    setModalType("error");
    setModalMessage("Terjadi gangguan koneksi server.");
    setModalOpen(true);
  }
};

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Perubahan Status Anggota"
        subtitle="Perubahan status aktif, pasif, atau keluar"
        icon={<UserCog size={20} />}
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
						<div className="flex items-center justify-between mb-1">
							<label className="text-sm font-semibold">Anggota</label>

							{statusSaatIni && (
								<div className="flex items-center gap-2">
									<span className="text-sm text-slate-500">
										Status Saat Ini
									</span>
									<StatusPill status={statusSaatIni} />
								</div>
							)}
						</div>
						

					<AutoCompleteInput
						fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota`}
						value={anggotaId}
						displayValue={anggotaLabel}
						valueKey="id"
						labelKey="nama"
						onChange={(id, item) => {
							const a = item as AnggotaItem;
							setAnggotaId(id ?? null);
							setAnggotaLabel(a ? `${a.nama} • ${a.nomor_anggota}` : "");
							setStatusSaatIni(a?.status === "nonaktif" ? "pasif" : a?.status);
							setStatusBaru(undefined);
						}}
					/>

{hasDraft && (
  <div className="mb-3">
    <StatusPill status={draftStatus ?? "draft"} />
  </div>
)}

            {/* STATUS SAAT INI & STATUS BARU */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<DatePicker
								label="Tanggal Efektif"
								value={tanggalEfektif}
								onChange={(v) => v && setTanggalEfektif(v)}
							/>

							<SearchableSelect
								label="Status Baru"
								options={[
									{ label: "Aktif", value: "aktif" },
									{ label: "Pasif", value: "pasif" },
									{ label: "Keluar", value: "keluar" },
								]}
								value={statusBaru ?? ""}
								onChange={(v) => setStatusBaru(v as AnggotaItem["status"])}
							/>
						</div>

            <TextAreaInput
              label="Keterangan Perubahan"
              value={keterangan}
              onChange={setKeterangan}
            />
          </div>

          {/* ================= RIGHT COLUMN ================= */}
          <div>
            <div className="rounded-xl border bg-slate-50 dark:bg-slate-900 p-5">
              <div className="text-sm font-semibold mb-4">
                Dampak Perubahan Status
              </div>

              <TotalsSection
                items={[
                  {
                    label: "Status Lama",
                    value: statusSaatIni
                      ? statusSaatIni.toUpperCase()
                      : "-",
                  },
                  {
                    label: "Status Baru",
                    value: statusBaru
                      ? statusBaru.toUpperCase()
                      : "-",
                  },
                ]}
              />
            </div>

            <div className="mt-6 rounded-xl border border-yellow-300 bg-yellow-50 p-4 text-yellow-800">
              <div className="flex gap-2 items-start">
                <AlertCircle className="mt-1" />
                <div>
                  <div className="font-semibold">
                    Catatan Perubahan Status
                  </div>
                  <ul className="text-sm list-disc ml-5 mt-2 space-y-1">
                    <li>Hak & kewajiban menyesuaikan status baru</li>
                    <li>Tidak menghapus data keanggotaan</li>
                    <li>Perubahan tercatat dalam audit log</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ACTION */}
        <div className="flex justify-end gap-2 mt-8">
<div className="flex justify-end gap-2 mt-8">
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
    variant="primary"
    className="w-55 justify-center"
    disabled={!hasDraft || draftStatus !== "draft"}
    onClick={handleAjukanPerubahanStatus}
  >
    Ajukan Perubahan Status
  </ActionButton>
</div>

        </div>
      </GlassCard>

<BaseModal
  open={modalOpen}
  onClose={() => setModalOpen(false)}
  title={
    modalType === "success"
      ? "Pengajuan Perubahan Status"
      : "Terjadi Kesalahan"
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
