//===================================================================
// D:\aruna\apps\web\app\dashboard\pengaturan\format-dokumen\page.tsx
// TITAN PREMIUM 2026 EDITION
//===================================================================

"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Sparkles,
  Plus,
  Settings,
  Eye,
  ArrowRight,
  Layers,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import EmptyState from "@/components/ui/common/EmptyState";

import axios from "@/lib/axios";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";
import { useRouter } from "next/navigation";

/* ============================================================ */

type FormatItem = {
  id: number;
  jenis: string;
  is_active: boolean;
  is_override: boolean;
};

/* ============================================================ */

export default function FormatDokumenPage() {
  const { company } = useDashboardData();
  const router = useRouter();

  const [formats, setFormats] = useState<FormatItem[]>([]);
  const [loading, setLoading] = useState(false);

  /* ================= FETCH ================= */
  const fetchFormats = async () => {
    if (!company?.id) return;

    setLoading(true);
    try {
      const res = await axios.get(
        `/documents/format/company?company_id=${company.id}`
      );
      setFormats(res.data?.data || res.data || []);
    } catch (err) {
      setFormats([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFormats();
  }, [company]);

  /* ============================================================ */

  return (
    <div className="px-6 pb-28 space-y-10">
      <PageHeader
        title="Format Dokumen Perusahaan"
        subtitle="Daftar format dokumen yang saat ini digunakan oleh perusahaan"
        icon={<FileText size={26} />}
        className="mt-8"
        actions={
          <div className="flex items-center gap-3">
            <ActionButton
              icon={Plus}
              onClick={() =>
                router.push("/dashboard/pengaturan/format-dokumen/setup")
              }
            >
              Atur / Pilih Format
            </ActionButton>
          </div>
        }
      />

      {/* ================= EMPTY STATE ================= */}
      {!loading && formats.length === 0 && (
        <div className="pt-10">
          <EmptyState
            title="Belum Ada Format Aktif"
            description="Silakan tentukan format dokumen yang ingin digunakan oleh perusahaan."
            action={
              <ActionButton
                icon={Plus}
                onClick={() =>
                  router.push("/dashboard/pengaturan/format-dokumen/setup")
                }
              >
                Konfigurasi Sekarang
              </ActionButton>
            }
          />
        </div>
      )}

      {/* ================= GRID ================= */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {formats.map((f, i) => (
          <motion.div
            key={f.id}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <GlassCard className="p-6 space-y-5 transition-all duration-300 hover:scale-[1.02] border border-transparent hover:border-white/10 dark:hover:border-white/10">
              {/* HEADER */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold capitalize tracking-wide">
                    {f.jenis.replace(/_/g, " ")}
                  </h3>

                  <div className="flex gap-2 mt-3">
                    <StatusPill
                      color={f.is_active ? "green" : "gray"}
                    >
                      {f.is_active ? "Aktif" : "Tidak Aktif"}
                    </StatusPill>

                    <StatusPill
                      color={f.is_override ? "blue" : "orange"}
                    >
                      {f.is_override
                        ? "Custom Company"
                        : "Default System"}
                    </StatusPill>
                  </div>
                </div>

                <Layers className="opacity-40" size={18} />
              </div>

              {/* ACTIONS */}
              <div className="flex gap-3 pt-2">
                <ActionButton
                  icon={Eye}
                  variant="outline"
                  onClick={() =>
                    router.push(
                      `/dashboard/pengaturan/format-dokumen/${f.jenis}?mode=preview`
                    )
                  }
                >
                  Preview
                </ActionButton>

                <ActionButton
                  icon={Settings}
                  onClick={() =>
                    router.push(
                      `/dashboard/pengaturan/format-dokumen/${f.jenis}?mode=edit`
                    )
                  }
                >
                  Edit
                </ActionButton>
              </div>

              {/* FOOTER INFO */}
              <div className="text-xs opacity-60 pt-4 flex items-center gap-1">
                Kelola redaksi, header, footer, layout & branding perusahaan
                <ArrowRight size={12} />
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}