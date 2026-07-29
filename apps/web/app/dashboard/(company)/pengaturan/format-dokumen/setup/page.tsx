//=================================================================================
// D:\aruna\apps\web\app\dashboard\pengaturan\format-dokumen\setup\page.tsx
// TITAN 2026 – TEMPLATE SELECTOR (CONNECTED)
//=================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FileText,
  CheckCircle,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import EmptyState from "@/components/ui/common/EmptyState";

import axios from "@/lib/axios";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

/* ============================================================ */

type TemplateItem = {
  id: string;          // UUID
  name: string;
  description?: string;
  jenis: string;
  is_active: boolean;
};

/* ============================================================ */

export default function SetupFormatPage() {
  const { company } = useDashboardData();
  const router = useRouter();

  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  /* ================= FETCH TEMPLATE GLOBAL ================= */
  const fetchTemplates = async () => {
    setLoading(true);

    try {
      const res = await axios.get("/admin/settings/templates");
      const data = res.data?.data || res.data || [];
      setTemplates(Array.isArray(data) ? data : []);
    } catch (err) {
      setTemplates([]);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  /* ================= ASSIGN KE COMPANY ================= */
  const handleAssign = async (templateId: string) => {
    if (!company?.id) return;

    setSavingId(templateId);

    try {
      await axios.post("/documents/format/company/assign", {
        company_id: company.id,
        template_id: templateId,
        jenis: "company",
      });

      router.push("/dashboard/pengaturan/format-dokumen");
    } catch (err) {
      console.error(err);
    }

    setSavingId(null);
  };

  /* ============================================================ */

  return (
    <div className="px-6 pb-28 space-y-10">
      <PageHeader
        title="Pilih Template Dokumen"
        subtitle="Pilih template global yang akan digunakan oleh perusahaan"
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

      {!loading && templates.length === 0 && (
        <EmptyState
          title="Tidak Ada Template"
          description="Belum ada template tersedia dari sistem."
        />
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {templates.map((tpl, i) => (
          <motion.div
            key={tpl.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <GlassCard className="p-6 space-y-5 hover:scale-[1.02] transition-all duration-300">
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">
                  {tpl.name}
                </h3>

                <p className="text-sm opacity-60 line-clamp-2">
                  {tpl.description || "Tanpa deskripsi"}
                </p>

                <div className="flex gap-2 flex-wrap">
                  <StatusPill status={tpl.is_active ? "active" : "inactive"} />
                  <StatusPill status="pending">
                    {tpl.jenis}
                  </StatusPill>
                </div>
              </div>

              <div className="pt-4">
                <ActionButton
                  icon={CheckCircle}
                  disabled={savingId === tpl.id}
                  onClick={() => handleAssign(tpl.id)}
                >
                  {savingId === tpl.id
                    ? "Memproses..."
                    : "Gunakan Template"}
                </ActionButton>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      <div className="pt-10">
        <ActionButton
          icon={ArrowLeft}
          variant="secondary"
          onClick={() =>
            router.push("/dashboard/pengaturan/format-dokumen")
          }
        >
          Kembali ke Daftar Format
        </ActionButton>
      </div>
    </div>
  );
}