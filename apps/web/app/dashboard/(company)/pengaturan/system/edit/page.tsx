//================================================================
// apps\web\app\dashboard\(company)\pengaturan\system\edit\page.tsx
//================================================================

"use client";

import { useState } from "react";
import Link from "next/link";
import { Settings, ArrowLeft } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import SectionTitle from "@/components/ui/common/SectionTitle";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import StatusPill from "@/components/ui/common/StatusPill";

export default function SistemEditPage() {
  /* ================= STATE (TIDAK DIUBAH) ================= */
  const [timezone, setTimezone] = useState("WIB");
  const [language, setLanguage] = useState("id");
  const [dateFormat, setDateFormat] = useState("DD-MM-YYYY");
  const [theme, setTheme] = useState("auto");
  const [maintenance, setMaintenance] = useState(false);

  return (
    <div className="w-full px-4 pb-28 space-y-8">

      {/* ================= HEADER ================= */}

      <PageHeader
        title="Pengaturan Sistem"
        subtitle="Konfigurasi inti dan preferensi global aplikasi"
        icon={<Settings size={18} />}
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

          {/* ================= ZONA WAKTU & BAHASA ================= */}

          <div className="space-y-6">

            <SectionTitle title="Zona Waktu & Bahasa" />

            <SelectDropdown
              label="Zona Waktu"
              value={timezone}
              onChange={(v) => setTimezone(String(v))}
              options={[
                { value: "WIB", label: "WIB (UTC+7)" },
                { value: "WITA", label: "WITA (UTC+8)" },
                { value: "WIT", label: "WIT (UTC+9)" },
              ]}
            />

            <SelectDropdown
              label="Bahasa Sistem"
              value={language}
              onChange={(v) => setLanguage(String(v))}
              options={[
                { value: "id", label: "Bahasa Indonesia" },
                { value: "en", label: "English" },
              ]}
            />

          </div>

          {/* ================= TAMPILAN & FORMAT ================= */}

          <div className="space-y-6">

            <SectionTitle title="Tampilan & Format" />

            <SelectDropdown
              label="Format Tanggal"
              value={dateFormat}
              onChange={(v) => setDateFormat(String(v))}              
              options={[
                { value: "DD-MM-YYYY", label: "DD-MM-YYYY" },
                { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
                { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
              ]}
            />

            <SelectDropdown
              label="Tema Sistem"
              value={theme}
              onChange={(v) => setTheme(String(v))}                    
              options={[
                { value: "light", label: "Terang" },
                { value: "dark", label: "Gelap" },
                { value: "auto", label: "Otomatis (Sistem)" },
              ]}
            />

          </div>

          {/* ================= MODE MAINTENANCE ================= */}

          <div className="space-y-4">

            <SectionTitle title="Mode Maintenance" />

            <div className="flex items-center justify-between rounded-xl border border-gray-200/60 dark:border-white/10 px-4 py-3 bg-white/60 dark:bg-white/[0.04]">

              <div className="space-y-0.5">

                <p className="font-medium text-sm text-gray-800 dark:text-gray-100">
                  Aktifkan Mode Maintenance
                </p>

                <p className="text-xs text-gray-500">
                  Sistem masuk mode perawatan dan tidak dapat diakses user umum
                </p>

              </div>

              <div className="flex items-center gap-3">

                <StatusPill color={maintenance ? "amber" : "gray"}>
                  {maintenance ? "Aktif" : "Nonaktif"}
                </StatusPill>

                <CheckboxFilterItem
                  checked={maintenance}
                  onChange={setMaintenance}
                  label=""
                />

              </div>

            </div>

          </div>

        </div>

        {/* ================= FOOTER ================= */}

        <div className="px-6 py-4 border-t border-gray-200/60 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.03] flex justify-between items-center">

          <Link href="/dashboard/pengaturan/sistem">
            <ActionButton variant="secondary">
              Batal
            </ActionButton>
          </Link>

          <ActionButton variant="primary">
            Simpan Perubahan
          </ActionButton>

        </div>

      </GlassCard>

    </div>
  );
}