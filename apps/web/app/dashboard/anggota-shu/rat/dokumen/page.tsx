//=================================================================//
// D:\aruna\apps\web\app\dashboard\anggota-shu\rat\dokumen\page.tsx
//=================================================================//

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Download,
  ShieldCheck,
	AlertTriangle, 
} from "lucide-react";
import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import SummaryCard from "@/components/ui/cards/SummaryCard";

export default function RATDokumenPage() {
  const router = useRouter();
  const [rat, setRat] = useState<any>(null);
  const [loading, setLoading] = useState(true);
	const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/active`, {
      credentials: "include",
    })
      .then(async (r) => {
        if (!r.ok) return null;

        const ct = r.headers.get("content-type");
        if (!ct?.includes("application/json")) return null;

        return r.json();
      })
      .then(setRat)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dokumen RAT"
        subtitle="Dokumen resmi hasil Rapat Anggota Tahunan"
        icon={<FileText size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            icon={ArrowLeft}
            variant="secondary"
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT */}
        <div className="xl:col-span-2 space-y-6">

          <GlassCard>
            <ActionBar
              title="Informasi Dokumen RAT"
              subtitle="Ringkasan metadata dokumen"
            />

            <div className="mt-4 space-y-2">
              <KeyValueRow label="Tahun Buku" value={rat?.tahun_buku ?? "-"} />
              <KeyValueRow label="Jenis Dokumen" value="RAT Tahunan" />
              <KeyValueRow
                label="Status Dokumen"
                value={rat?.legal?.terkunci ? "Final" : "Draft"}
              />
              <KeyValueRow
                label="Status Legal"
                value={rat?.legal?.terkunci ? "Disahkan" : "Belum Disahkan"}
              />
            </div>
          </GlassCard>

          <GlassCard>
            <ActionBar
              title="Preview Dokumen"
              subtitle="Pratinjau dokumen RAT (PDF)"
            />

            <div className="mt-4 h-[520px] flex items-center justify-center border rounded-xl text-sm text-muted-foreground">
              Preview PDF Dokumen RAT
            </div>
          </GlassCard>

        </div>

        {/* RIGHT */}
        <div className="space-y-6">

          <GlassCard>
            <SummaryCard
              title="Legalitas Dokumen"
              value={rat?.legal?.terkunci ? "Final & Sah" : "Draft"}
              description="Status pengesahan RAT"
              icon={ShieldCheck}
            />
          </GlassCard>

          <GlassCard>
            <div className="space-y-3">
              <ActionButton
                icon={Download}
                variant="secondary"
                className="w-full justify-center"
                onClick={() => setShowInfo(true)}
              >
                Unduh Dokumen RAT (PDF)
              </ActionButton>
            </div>
          </GlassCard>
            <BaseModal
              open={showInfo}
              onClose={() => setShowInfo(false)}
              title="Dokumen Belum Bisa Diunduh"
              icon={<AlertTriangle className="text-yellow-500" />}
            >
              <p className="text-sm text-muted-foreground">
                Dokumen RAT belum disahkan.
                <br />
                Silakan lakukan pengesahan RAT terlebih dahulu
                agar dokumen dapat diunduh secara resmi.
              </p>
            </BaseModal>
        </div>
      </div>
    </div>
  );
}