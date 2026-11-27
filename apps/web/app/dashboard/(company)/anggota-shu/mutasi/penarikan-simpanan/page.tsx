//======================================================================
// apps\web\app\dashboard\anggota-shu\mutasi\penarikan-simpanan\page.tsx
//======================================================================

"use client";

import { useEffect, useState } from "react";
import {
  HandCoins,
  ArrowLeft,
  Save,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import TotalsSection from "@/shared/unit-features/penjualan/components/TotalsSection";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type HakPenarikan = {
  simpanan_pokok: string | number | null;
  simpanan_wajib: string | number | null;
  shu: string | number | null;
};

type AnggotaItem = {
  id: string;
  nama: string;
  nomor_anggota: string;
};

/* ================= HELPERS ================= */
const formatRupiah = (v: any) =>
  `Rp ${(parseFloat(v ?? 0) || 0).toLocaleString("id-ID")}`;

export default function PenarikanSimpananPage() {
  const router = useRouter();

  const [anggotaId, setAnggotaId] = useState<string | null>(null);
  const [anggotaLabel, setAnggotaLabel] = useState("");
  const [hak, setHak] = useState<HakPenarikan | null>(null);
  const [keterangan, setKeterangan] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalMessage, setModalMessage] = useState("");
  const [auditId, setAuditId] = useState<string | null>(null);

  /* ================= FETCH HAK ================= */
  useEffect(() => {
    if (!anggotaId) {
      setHak(null);
      return;
    }

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/penarikan/hak/${anggotaId}`,
      { credentials: "include" }
    )
      .then((r) => r.json())
      .then(setHak)
      .catch(() => setHak(null));
  }, [anggotaId]);

  /* ================= SIMPAN (FINAL STEP) ================= */
  const handleTarikSimpanan = async () => {
    if (!anggotaId) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/penarikan/eksekusi`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            anggota_id: anggotaId,
            keterangan,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setModalType("error");
        setModalMessage(data.message || "Penarikan gagal diproses.");
        setModalOpen(true);
        return;
      }
      setAuditId(data.audit_id);
      setModalType("success");
      setModalMessage(
        "Penarikan simpanan berhasil. Status anggota otomatis menjadi KELUAR."
      );
      setModalOpen(true);

      // reset state
      setAnggotaId(null);
      setAnggotaLabel("");
      setHak(null);
      setKeterangan("");
    } catch {
      setModalType("error");
      setModalMessage("Terjadi gangguan koneksi server.");
      setModalOpen(true);
    }
  };

  /* ================= RENDER ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Penarikan Simpanan"
        subtitle="Tahap akhir mutasi keluar anggota"
        icon={<HandCoins size={20} />}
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* ================= LEFT ================= */}
          <div className="space-y-4">
            <label className="text-sm font-semibold">
              Anggota (Mutasi Keluar Disetujui)
            </label>

            <AutoCompleteInput
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota?mutasi_status=approved`}
              value={anggotaId}
              displayValue={anggotaLabel}
              valueKey="id"
              labelKey="nama"
              onChange={(id, item) => {
                const a = item as AnggotaItem;
                setAnggotaId(id ?? null);
                setAnggotaLabel(
                  a ? `${a.nama} • ${a.nomor_anggota}` : ""
                );
              }}
            />

            <TextAreaInput
              label="Keterangan Penarikan"
              value={keterangan}
              onChange={setKeterangan}
            />
          </div>

          {/* ================= RIGHT ================= */}
          <div>
            <div className="rounded-xl border bg-slate-50 dark:bg-slate-900 p-5">
              <div className="text-sm font-semibold mb-4">
                Hak Penarikan Anggota
              </div>

              <TotalsSection
                items={[
                  {
                    label: "Simpanan Pokok",
                    value: hak
                      ? formatRupiah(hak.simpanan_pokok)
                      : "-",
                  },
                  {
                    label: "Simpanan Wajib",
                    value: hak
                      ? formatRupiah(hak.simpanan_wajib)
                      : "-",
                  },
                  {
                    label: "SHU",
                    value: hak
                      ? formatRupiah(hak.shu)
                      : "-",
                  },
                ]}
              />
            </div>
          </div>
        </div>

        {/* ================= ACTION ================= */}
        <div className="flex justify-end gap-2 mt-8">
          <ActionButton
            icon={Save}
            variant="danger"
            className="w-56 justify-center"
            disabled={!anggotaId || !hak}
            onClick={handleTarikSimpanan}
          >
            Tarik Simpanan & Selesaikan
          </ActionButton>
        </div>
      </GlassCard>

      <BaseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalType === "success" ? "Berhasil" : "Gagal"}
      >
        <div>{modalMessage}</div>

        {modalType === "success" && auditId && (
          <a
            href={`${process.env.NEXT_PUBLIC_API_URL}/koperasi/penarikan/pdf/${auditId}`}
            target="_blank"
            className="underline text-sm mt-3 inline-block"
          >
            Download PDF Bukti Penarikan
          </a>
        )}
      </BaseModal>
    </div>
  );
}
