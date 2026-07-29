// ==============================================
// D:\aruna\apps\web\app\anggota\absensi\page.tsx
// ==============================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  Users,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import BaseModal from "@/components/modals/BaseModal";

export default function AnggotaAbsensiPage() {
  const router = useRouter();

  const [rat, setRat] = useState<any>(null);
  const [hadir, setHadir] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    fetch(`${API}/koperasi/rat/active`, {
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(setRat)
      .finally(() => setLoading(false));
  }, [API]);

  const submitAbsensi = async () => {
    await fetch(`${API}/koperasi/rat/absensi`, {
      method: "POST",
      credentials: "include",
    });
    setHadir(true);
    setShowConfirm(false);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-500">
        Memuat data absensi…
      </div>
    );
  }

  return (
    <div className="px-2 pb-28 space-y-8">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Absensi RAT"
        subtitle="Konfirmasi kehadiran Rapat Anggota Tahunan"
        icon={<Users size={24} />}
        className="mt-6"
      />

      {/* ================= BACK BUTTON ================= */}
      <ActionButton
        icon={ArrowLeft}
        variant="ghost"
        onClick={() => router.back()}
      >
        Kembali
      </ActionButton>

      {/* ================= STATUS SUMMARY ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard
          title="Tahun Buku"
          value={rat?.tahun_buku ?? "-"}
          description="Periode RAT"
          icon={CalendarClock}
        />
        <SummaryCard
          title="Status RAT"
          value={rat?.legal?.terkunci ? "Telah Disahkan" : "Sedang Berlangsung"}
          description="Status rapat"
          icon={CheckCircle2}
        />
        <SummaryCard
          title="Kehadiran Anda"
          value={hadir ? "Hadir" : "Belum Absen"}
          description="Status absensi"
          icon={hadir ? CheckCircle2 : AlertTriangle}
        />
      </div>

      {/* ================= DETAIL INFO ================= */}
      <GlassCard className="p-5">
        <ActionBar
          title="Informasi Rapat"
          subtitle="Ringkasan status RAT & absensi"
        />

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KeyValueRow label="Tahun Buku" value={rat?.tahun_buku ?? "-"} />
          <KeyValueRow
            label="Status RAT"
            value={rat?.legal?.terkunci ? "Disahkan" : "Berlangsung"}
          />
          <KeyValueRow
            label="Kehadiran"
            value={hadir ? "Sudah Absen" : "Belum Absen"}
          />
        </div>
      </GlassCard>

      {/* ================= ACTION ================= */}
      <GlassCard className="p-5">
        <div className="flex justify-center">
          <ActionButton
            size="lg"
            className="w-full md:w-96 justify-center"
            disabled={hadir || rat?.legal?.terkunci}
            onClick={() => setShowConfirm(true)}
          >
            {hadir
              ? "Anda Sudah Tercatat Hadir"
              : "Hadir & Konfirmasi Absensi"}
          </ActionButton>
        </div>
      </GlassCard>

      {/* ================= MODAL ================= */}
      <BaseModal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Konfirmasi Kehadiran"
        icon={<CheckCircle2 className="text-emerald-500" />}
      >
        <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
          Dengan menekan tombol <b>Ya, Saya Hadir</b>, Anda menyatakan
          kehadiran secara resmi dalam Rapat Anggota Tahunan.
        </p>

        <div className="flex justify-end gap-3">
          <ActionButton
            variant="secondary"
            onClick={() => setShowConfirm(false)}
          >
            Batal
          </ActionButton>
          <ActionButton onClick={submitAbsensi}>
            Ya, Saya Hadir
          </ActionButton>
        </div>
      </BaseModal>

    </div>
  );
}