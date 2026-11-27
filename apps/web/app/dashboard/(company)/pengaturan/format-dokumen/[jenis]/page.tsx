//=============================================================================
// apps\web\app\dashboard\(company)\pengaturan\format-dokumen\[jenis]\page.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FileText,
  Save,
  RotateCcw,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";

import axios from "@/lib/axios";
import useDashboard from "@/app/dashboard/_core/useDashboard";

/* ============================================================ */

export default function FormatDokumenDetailPage() {
  const { jenis } = useParams();
  const router = useRouter();
  const { company } = useDashboard();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [headerText, setHeaderText] = useState("");
  const [footerText, setFooterText] = useState("");
  const [catatanText, setCatatanText] = useState("");

  const [formatId, setFormatId] = useState<string | null>(null);
  const [isOverride, setIsOverride] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateFile, setTemplateFile] = useState("");  
  const [templateHtml, setTemplateHtml] = useState("");

  /* ============================================================ */
  /* FETCH FORMAT */
  
const getTemplateViewer = () => {
  if (!templateFile) return null;

  const fileUrl = `${process.env.NEXT_PUBLIC_API_URL}/${templateFile.replace(/\\/g, "/")}`;
  const lower = templateFile.toLowerCase();

  if (lower.endsWith(".pdf")) {
    return (
      <iframe
        src={fileUrl}
        className="w-full h-[500px] rounded-xl border"
      />
    );
  }

  if (lower.endsWith(".docx") || lower.endsWith(".doc")) {
    return (
      <iframe
        src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`}
        className="w-full h-[500px] rounded-xl border"
      />
    );
  }

  return (
    <a
      href={fileUrl}
      target="_blank"
      className="text-sm underline opacity-70"
    >
      Buka Template
    </a>
  );
};

  const fetchFormat = async () => {
    if (!company?.company_uuid) return;

    setLoading(true);

    try {
      const res = await axios.get(
        `/documents/format/company?company_id=${company.company_uuid}`
      );

      const list = res.data?.data || res.data || [];

      const found = list.find(
        (f: any) => f.jenis === jenis
      );

      if (found) {
        setFormatId(found.id);

        setHeaderText(found.header_text || "");
        setFooterText(found.footer_text || "");
        setCatatanText(found.catatan_text || "");

        setIsOverride(found.is_override || false);

        // ambil template dari system
        setTemplateName(found.template?.name || "");
        setTemplateFile(found.template?.file_path || "");
      }
      if (found?.template?.id) {
        const htmlRes = await axios.get(
          `/admin/settings/templates/${found.template.id}/html`
        );

        setTemplateHtml(htmlRes.data.html);
      }      

    } catch (err) {}

    setLoading(false);
  };

  useEffect(() => {
    fetchFormat();
  }, [company, jenis]);

  /* ============================================================ */
  /* SAVE */

  const handleSave = async () => {
    if (!formatId) return;

    setSaving(true);

    try {
      await axios.patch(
        `/documents/format/company/${formatId}`,
        {
          header_text: headerText,
          footer_text: footerText,
          catatan_text: catatanText,
        }
      );

      setIsOverride(true);
    } catch (err) {}

    setSaving(false);
  };

  /* ============================================================ */
  /* RESET */

  const handleReset = async () => {
    if (!formatId) return;

    await axios.post(
      `/documents/format/company/${formatId}/reset`
    );

    setHeaderText("");
    setFooterText("");
    setCatatanText("");
    setIsOverride(false);
  };

  /* ============================================================ */

  return (
    <div className="px-6 pb-28 space-y-8">

      <PageHeader
        title={`Edit Format ${String(jenis).replace(/_/g, " ")}`}
        subtitle="Kustomisasi redaksi dokumen perusahaan"
        icon={<FileText size={26} />}
        className="mt-8"
        actions={
          <ActionButton 
            variant="secondary" 
            icon={ArrowLeft} 
            className="w-40 justify-center"
            onClick={() => router.back()}>
            Kembali
          </ActionButton>
        } 
      />

      <div className="grid xl:grid-cols-2 gap-8">

        {/* ================= EDITOR ================= */}

        <GlassCard className="p-6 space-y-6">

          <TextInput
            label="Header Dokumen"
            value={headerText}
            onChange={(val) => setHeaderText(String(val))}
            placeholder="Contoh: PT. Nokenik Global"
          />

          <TextAreaInput
            label="Footer Dokumen"
            value={footerText}
            onChange={setFooterText}
            placeholder="Contoh: Terima kasih atas kepercayaan Anda"
          />

          <TextAreaInput
            label="Catatan Tambahan"
            value={catatanText}
            onChange={setCatatanText}
            placeholder="Syarat & ketentuan..."
          />

          <div className="flex gap-3 pt-4">

            <ActionButton
              icon={Save}
              onClick={handleSave}
              disabled={saving}
            >
              {saving
                ? "Menyimpan..."
                : "Simpan Perubahan"}
            </ActionButton>

            <ActionButton
              icon={RotateCcw}
              variant="outline"
              onClick={handleReset}
            >
              Reset Default
            </ActionButton>
          </div>

        </GlassCard>

        {/* ================= PREVIEW ================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >

          <GlassCard className="p-8 min-h-[500px] space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold uppercase">
                  {String(jenis).replace(/_/g, " ")}
                </h2>
                <p className="text-sm opacity-70">
                  {company?.company_name}
                </p>
              </div>

              <div className="text-right text-sm opacity-70">
                No: 0001/ARUNA/2026
                <br />
                Tanggal: 01 Januari 2026
              </div>
            </div>

            <div className="border-t pt-4 text-sm">
              <p className="font-semibold">
                {headerText || "[Header Dokumen]"}
              </p>
            </div>
            {templateHtml && (
              <div
                className="prose max-w-none border rounded-xl p-4 bg-white"
                dangerouslySetInnerHTML={{ __html: templateHtml }}
              />
            )}

            <div className="text-sm opacity-70 pt-4">
              {catatanText || "[Catatan Tambahan]"}
            </div>

            <div className="border-t pt-4 text-xs opacity-60">
              {footerText || "[Footer Dokumen]"}
            </div>
          </GlassCard>

        </motion.div>

      </div>
    </div>
  );
}