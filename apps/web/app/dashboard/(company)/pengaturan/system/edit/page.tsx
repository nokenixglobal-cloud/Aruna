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
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import SectionTitle from "@/components/ui/common/SectionTitle";

export default function SistemEditPage() {
  /* ================= STATE (TIDAK DIUBAH) ================= */
  const [timezone, setTimezone] = useState("WIB");
  const [language, setLanguage] = useState("id");
  const [dateFormat, setDateFormat] = useState("DD-MM-YYYY");
  const [theme, setTheme] = useState("auto");

  return (
    <div className="w-full px-4 pb-28 space-y-8">

      {/* ================= HEADER ================= */}

      <PageHeader
        title="Preferensi Perusahaan"
        subtitle="Atur preferensi tampilan dan regional untuk perusahaan ini"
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

            <SearchableSelect
              label="Zona Waktu"
              value={timezone}
              onChange={(v) => setTimezone(String(v))}
              options={[
                { value: "WIB", label: "WIB (UTC+7)" },
                { value: "WITA", label: "WITA (UTC+8)" },
                { value: "WIT", label: "WIT (UTC+9)" },
              ]}
            />

            <SearchableSelect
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

            <SearchableSelect
              label="Format Tanggal"
              value={dateFormat}
              onChange={(v) => setDateFormat(String(v))}              
              options={[
                { value: "DD-MM-YYYY", label: "DD-MM-YYYY" },
                { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
                { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
              ]}
            />

            <SearchableSelect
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

          <div className="rounded-xl border border-gray-200/60 bg-white/60 px-4 py-3 text-xs leading-5 text-gray-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-300">
            Preferensi ini ditujukan untuk pengalaman pengguna di perusahaan ini. Pengaturan platform dan pemeliharaan sistem berada di luar menu company.
          </div>

        </div>

        {/* ================= FOOTER ================= */}

        <div className="px-6 py-4 border-t border-gray-200/60 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.03] flex justify-between items-center">

          <Link href="/dashboard/pengaturan/system">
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
