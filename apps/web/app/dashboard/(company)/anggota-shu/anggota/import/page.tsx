//=============================================================//
// apps\web\app\dashboard\anggota-shu\anggota\import\page.tsx
//=============================================================//

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  ArrowLeft,
  FileSpreadsheet,
  Download,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import UploadField from "@/components/ui/forms/UploadField";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";
import BaseModal from "@/components/modals/BaseModal";

type ImportResult = {
  total: number;
  success: number;
  failed: number;
  skipped?: number;
  errors?: { row: number; message: string }[];
};

export default function ImportAnggotaPage() {
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);

  async function handleImport() {
    if (!file) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/import`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      if (!res.ok) {
        throw new Error("Gagal memproses import");
      }

      const json = await res.json();
      setResult(json);
      setOpenModal(true);
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan saat mengimpor file.");
      setOpenModal(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Import Anggota"
        subtitle="Unggah data anggota dari file Excel (.xlsx)"
        icon={<FileSpreadsheet size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={14} />}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= IMPORT CARD ================= */}
      <GlassCard className="p-6 space-y-6">
        <ActionBar
          title="Unggah File Excel"
          subtitle="Gunakan template resmi agar data dapat diproses dengan benar"
          actions={
            <ActionButton
              icon={<Download size={14} />}
              variant="ghost"
              onClick={() =>
                window.open(
                  `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/template`,
                  "_blank"
                )
              }
            >
              Unduh Template
            </ActionButton>
          }
        />

        {/* FILE FIELD */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <div className="md:col-span-2">
            <UploadField
              label="File Excel Anggota (.xlsx)"
              accept=".xlsx"
              previewUrls={[]}
              onChange={(files: any) => {
                const f = files?.[0];
                if (f) setFile(f);
              }}
            />
          </div>

          {/* INFO BOX */}
          <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground space-y-2">
            <div className="font-semibold text-slate-700 dark:text-slate-200">
              Ketentuan File
            </div>
            <ul className="list-disc pl-5 space-y-1">
              <li>Format: .xlsx</li>
              <li>1 baris = 1 anggota</li>
              <li>Kolom wajib harus terisi</li>
              <li>Data duplikat akan dilewati</li>
            </ul>
          </div>
        </div>

        {/* ACTION */}
        <div className="flex justify-end">
          <ActionButton
            icon={<Upload size={16} />}
            variant="secondary"
            loading={loading}
            disabled={!file}
            onClick={handleImport}
          >
            Proses Import
          </ActionButton>
        </div>
      </GlassCard>

      {/* ================= MODAL RESULT ================= */}
      <BaseModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title={error ? "Import Gagal" : "Hasil Import Anggota"}
        footer={
          <div className="w-full flex justify-center">
            <ActionButton
              variant="secondary"
              className="w-52 justify-center"
              onClick={() => setOpenModal(false)}
            >
              OK
            </ActionButton>
          </div>
        }        
      >
        {error && (
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-xs text-muted-foreground">Total Baris</div>
                <div className="mt-1 rounded-lg border px-3 py-2 font-semibold">
                  {result.total}
                </div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground">Berhasil</div>
                <div className="mt-1 rounded-lg border px-3 py-2 font-semibold text-emerald-600">
                  {result.success}
                </div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground">Gagal</div>
                <div className="mt-1 rounded-lg border px-3 py-2 font-semibold text-rose-600">
                  {result.failed}
                </div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground">Dilewati</div>
                <div className="mt-1 rounded-lg border px-3 py-2 font-semibold text-amber-600">
                  {result.skipped ?? 0}
                </div>
              </div>
            </div>

            {result.failed === 0 && (
              <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold">
                <CheckCircle size={16} />
                Import berhasil diproses
              </div>
            )}

            {Array.isArray(result.errors) && result.errors.length > 0 && (
              <div className="text-sm text-rose-600">
                <div className="font-semibold mb-2">Detail Baris Bermasalah:</div>
                <ul className="list-disc pl-5 space-y-1 max-h-60 overflow-auto">
                  {result.errors.map((e, i) => (
                    <li key={i}>
                      Baris {e.row}: {e.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </BaseModal>
    </div>
  );
}