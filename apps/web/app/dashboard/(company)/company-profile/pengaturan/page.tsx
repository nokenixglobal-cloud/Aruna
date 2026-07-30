//=====================================================================
// apps\web\app\dashboard\(company)\company-profile\pengaturan\page.tsx
//=====================================================================

"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

import {
  Settings2Icon,
  FileText,
  Layers,
  Building2,
  GitBranch,
  Briefcase,
  Users,
  ShieldCheck,
} from "lucide-react";

export default function PengaturanCompanyProfilePage() {
  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [companyId, setCompanyId] = useState<string | null>(null);

  // ================= LOAD PROFILE =================
  useEffect(() => {
    const loadProfile = async () => {
      const res = await fetch(`${API}/auth/user/me`, {
        credentials: "include",
      });

      if (!res.ok) return;

      const profile = await res.json();

      const id =
        profile?.user?.company?.id ??
        profile?.user?.company_id ??
        null;

      setCompanyId(id);
    };

    loadProfile();
  }, []);

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pengaturan Company Profile"
        subtitle="Kelola struktur, legalitas, unit usaha, dan pengaturan perusahaan"
        icon={<Settings2Icon size={24} />}
        className="mt-8"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

        <InteractiveCard
          title="Legalitas Types"
          description="Master jenis dokumen legal perusahaan"
          icon={<FileText size={20} />}
          href="/dashboard/company-profile/pengaturan/legalitas-types"
        />

        <InteractiveCard
          title="Struktur Organisasi"
          description="Jabatan dan struktur organisasi perusahaan"
          icon={<GitBranch size={20} />}
          href="/dashboard/company-profile/struktur-organisasi"
        />

        <InteractiveCard
          title="Bidang Usaha"
          description="Kategori dan sektor usaha perusahaan"
          icon={<Briefcase size={20} />}
          href="/dashboard/company-profile/bidang-usaha"
        />

        <InteractiveCard
          title="Unit Usaha"
          description="Pengelolaan unit usaha perusahaan"
          icon={<Building2 size={20} />}
          href="/dashboard/company-profile/unit-usaha"
        />

        <InteractiveCard
          title="Profil Perusahaan"
          description="Data owner dan kepemilikan saham"
          icon={<Users size={20} />}
          href="/dashboard/company-profile/pengaturan/profil-perusahaan"
        />

        <InteractiveCard
          title="Dokumen Perusahaan"
          description="Template dan dokumen internal perusahaan"
          icon={<Layers size={20} />}
          href="/dashboard/company-profile/dokumen"
        />
      </div>
    </div>
  );
}