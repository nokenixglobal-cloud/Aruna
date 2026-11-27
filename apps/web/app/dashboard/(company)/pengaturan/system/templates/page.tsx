//====================================================================
// apps\web\app\dashboard\(company)\pengaturan\system\templates\page.tsx
//====================================================================

"use client";

import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";
import { useState } from "react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import UploadField from "@/components/ui/forms/UploadField";
import FormSection from "@/components/ui/forms/FormSection";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

export default function TemplateDokumenPage() {
  /* ================= STATE (TIDAK DIUBAH) ================= */
  const [invoice, setInvoice] = useState<File | null>(null);
  const [kwitansi, setKwitansi] = useState<File | null>(null);
  const [quotation, setQuotation] = useState<File | null>(null);
  const [po, setPO] = useState<File | null>(null);
  const [doFile, setDOFile] = useState<File | null>(null);
  const [suratJalan, setSuratJalan] = useState<File | null>(null);

  const [kopSurat, setKopSurat] = useState<File | null>(null);
  const [memo, setMemo] = useState<File | null>(null);
  const [suratPernyataan, setSuratPernyataan] = useState<File | null>(null);

  const [kontrakKerja, setKontrakKerja] = useState<File | null>(null);
  const [slipGaji, setSlipGaji] = useState<File | null>(null);
  const [suratPeringatan, setSuratPeringatan] = useState<File | null>(null);
  const [formCuti, setFormCuti] = useState<File | null>(null);

  const [proposal, setProposal] = useState<File | null>(null);
  const [mou, setMou] = useState<File | null>(null);
  const [beritaAcara, setBeritaAcara] = useState<File | null>(null);

  const [perjanjianSewa, setPerjanjianSewa] = useState<File | null>(null);
  const [bast, setBast] = useState<File | null>(null);
  const [checklistAlat, setChecklistAlat] = useState<File | null>(null);
  const [formPengembalian, setFormPengembalian] = useState<File | null>(null);

  const [footerDokumen, setFooterDokumen] = useState("");

  return (
    <div className="w-full px-4 pb-28 space-y-8">
      {/* ================= HEADER (LEVEL 2 SERAGAM) ================= */}
      <PageHeader
        title="Template Dokumen"
        subtitle="Kelola template dokumen yang digunakan perusahaan"
        icon={<FileText size={18} />}
        gradient
        actions={
          <Link href="/dashboard/pengaturan/system">
            <ActionButton variant="outline" icon={ArrowLeft}>
              Kembali
            </ActionButton>
          </Link>
        }
      />

      {/* ================= CONTENT ================= */}
      <GlassCard className="p-0 overflow-hidden">
        <div className="p-6 space-y-12">
          <FormSection title="Dokumen Transaksi">
            <UploadField label="Invoice" file={invoice} onChange={setInvoice} />
            <UploadField label="Kwitansi" file={kwitansi} onChange={setKwitansi} />
            <UploadField label="Quotation" file={quotation} onChange={setQuotation} />
            <UploadField label="Purchase Order (PO)" file={po} onChange={setPO} />
            <UploadField label="Delivery Order (DO)" file={doFile} onChange={setDOFile} />
            <UploadField label="Surat Jalan" file={suratJalan} onChange={setSuratJalan} />
          </FormSection>

          <FormSection title="Administrasi Perusahaan">
            <UploadField label="Kop Surat" file={kopSurat} onChange={setKopSurat} />
            <UploadField label="Memo Internal" file={memo} onChange={setMemo} />
            <UploadField
              label="Surat Pernyataan"
              file={suratPernyataan}
              onChange={setSuratPernyataan}
            />
          </FormSection>

          <FormSection title="Dokumen HR / SDM">
            <UploadField label="Kontrak Kerja" file={kontrakKerja} onChange={setKontrakKerja} />
            <UploadField label="Slip Gaji" file={slipGaji} onChange={setSlipGaji} />
            <UploadField
              label="Surat Peringatan"
              file={suratPeringatan}
              onChange={setSuratPeringatan}
            />
            <UploadField label="Form Cuti" file={formCuti} onChange={setFormCuti} />
          </FormSection>

          <FormSection title="Dokumen Proyek / Kerjasama">
            <UploadField label="Proposal / TOR" file={proposal} onChange={setProposal} />
            <UploadField label="MoU" file={mou} onChange={setMou} />
            <UploadField
              label="Berita Acara"
              file={beritaAcara}
              onChange={setBeritaAcara}
            />
          </FormSection>

          <FormSection title="Dokumen Rental / Penyewaan">
            <UploadField
              label="Perjanjian Sewa"
              file={perjanjianSewa}
              onChange={setPerjanjianSewa}
            />
            <UploadField label="BAST" file={bast} onChange={setBast} />
            <UploadField
              label="Checklist Alat"
              file={checklistAlat}
              onChange={setChecklistAlat}
            />
            <UploadField
              label="Form Pengembalian"
              file={formPengembalian}
              onChange={setFormPengembalian}
            />
          </FormSection>

          <FormSection title="Footer Dokumen Default">
            <TextAreaInput
              value={footerDokumen}
              onChange={(value) => setFooterDokumen(String(value))}
              placeholder="PT Aruna Nusantara • Jl. Contoh No. 123 • 08123456789"
            />
          </FormSection>
        </div>

        {/* ================= FOOTER ================= */}
        <div className="px-6 py-4 border-t border-gray-200/60 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.03] flex justify-end">
          <ActionButton variant="primary">
            Simpan Semua Template
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}
