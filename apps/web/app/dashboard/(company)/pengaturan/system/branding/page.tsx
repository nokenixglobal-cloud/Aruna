//====================================================================
// apps\web\app\dashboard\(company)\pengaturan\system\branding\page.tsx
//====================================================================

"use client";

import Link from "next/link";
import { Brush, ArrowLeft } from "lucide-react";
import { useState } from "react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

import UploadField from "@/components/ui/forms/UploadField";
import ColorField from "@/components/ui/forms/ColorField";
import FormSection from "@/components/ui/forms/FormSection";

export default function BrandingSystemPage() {
  /* ================= STATE (TIDAK DIUBAH) ================= */
  const [primaryColor, setPrimaryColor] = useState("#0d9488");
  const [accentColor, setAccentColor] = useState("#06b6d4");
  const [logo, setLogo] = useState<File | null>(null);
  const [favicon, setFavicon] = useState<File | null>(null);

  return (
    <div className="w-full px-4 pb-28 space-y-8">
      {/* ================= HEADER (LEVEL 2 SERAGAM) ================= */}
      <PageHeader
        title="Branding Perusahaan"
        subtitle="Kelola logo dan warna identitas visual perusahaan"
        icon={<Brush size={18} />}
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
          <FormSection title="Logo Perusahaan">
            <UploadField
              label="Upload Logo"
              description="PNG / JPG, disarankan rasio 1:1"
              file={logo}
              accept="image/*"
              onChange={setLogo}
            />
          </FormSection>

          <FormSection title="Favicon">
            <UploadField
              label="Upload Favicon (.ico)"
              description="Ukuran kecil, format .ico"
              file={favicon}
              accept=".ico"
              onChange={setFavicon}
            />
          </FormSection>

          <FormSection title="Warna Identitas Perusahaan">
            <ColorField
              label="Warna Utama (Primary)"
              value={primaryColor}
              onChange={setPrimaryColor}
            />
            <ColorField
              label="Warna Aksen (Accent)"
              value={accentColor}
              onChange={setAccentColor}
            />
          </FormSection>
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
