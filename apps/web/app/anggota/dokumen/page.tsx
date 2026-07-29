// ==============================================
// D:\aruna\apps\web\app\anggota\dokumen\page.tsx
// ==============================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Download,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import BaseModal from "@/components/modals/BaseModal";

export default function AnggotaDokumenPage() {
  const router = useRouter();
  const [rat, setRat] = useState<any>(null);
  const [showInfo, setShowInfo] = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    fetch(`${API}/koperasi/rat/active`, {
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(setRat);
  }, [API]);

  return (
    <div className="px-2 pb-28 space-y-8">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dokumen RAT"
        subtitle="Dokumen resmi hasil Rapat Anggota Tahunan"
        icon={<FileText size={24} />}
        className="mt-6"
      />

      {/* ================= BACK BUTTON ================= */}
      <div>
        <ActionButton
          icon={ArrowLeft}
          variant="ghost"
          onClick={() => router.back()}
        >
          Kembali
        </ActionButton>
      </div>

      {/* ================= INFO ================= */}
      <GlassCard className="p-5">
        <ActionBar
          title="Informasi Dokumen RAT"
          subtitle="Status dan validasi dokumen"
        />
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <KeyValueRow
            label="Tahun Buku"
            value={rat?.tahun_buku ?? "-"}
          />
          <KeyValueRow
            label="Status Dokumen"
            value={rat?.legal?.terkunci ? "Final / Disahkan" : "Draft"}
          />
        </div>
      </GlassCard>

      {/* ================= PREVIEW ================= */}
      <GlassCard className="p-5">
        <ActionBar title="Preview Dokumen RAT (PDF)" />
        <div className="mt-4 h-[540px] border rounded-2xl overflow-hidden bg-white">
          <iframe
            src={`${API}/koperasi/rat/export/pdf`}
            className="w-full h-full"
          />
        </div>
      </GlassCard>

      {/* ================= DOWNLOAD ================= */}
      <GlassCard className="p-5">
        <ActionButton
          icon={Download}
          className="w-full justify-center"
          disabled={!rat?.legal?.terkunci}
          onClick={() =>
            rat?.legal?.terkunci
              ? window.open(
                  `${API}/koperasi/rat/export/pdf`,
                  "_blank"
                )
              : setShowInfo(true)
          }
        >
          Unduh Dokumen RAT
        </ActionButton>
      </GlassCard>

      {/* ================= MODAL INFO ================= */}
      <BaseModal
        open={showInfo}
        onClose={() => setShowInfo(false)}
        title="Dokumen Belum Bisa Diunduh"
        icon={<AlertTriangle className="text-yellow-500" />}
      >
        <p className="text-sm text-muted-foreground leading-relaxed">
          Dokumen RAT masih berstatus <b>draft</b> dan belum disahkan.
          <br />
          Unduhan hanya tersedia setelah RAT dinyatakan final.
        </p>
      </BaseModal>

    </div>
  );
}