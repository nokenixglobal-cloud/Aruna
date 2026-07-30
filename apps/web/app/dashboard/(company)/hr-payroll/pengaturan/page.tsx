//===============================================================
// apps\web\app\dashboard\(company)\hr-payroll\pengaturan\page.tsx
//===============================================================

"use client";

import {
  Settings2,
  Users,
  Wallet,
  Scale,
  Calendar,
  Percent,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

export default function PengaturanHRPayrollPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Pengaturan Anggota & SHU"
        subtitle="Aturan, formula, dan kebijakan koperasi"
        icon={<Settings2 size={24} />}
        className="mt-8"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <InteractiveCard
          title="Manpower"
          description="Struktur Jabatan & Man Power"
          icon={<Users size={20} />}
          href="/dashboard/hr-payroll/pengaturan/manpower"
        />
        <InteractiveCard
          title="Jabatan & Struktur"
          description="Kelola jabatan, penempatan, dan struktur organisasi"
          icon={<Wallet size={20} />}
          href="/dashboard/hr-payroll/pengaturan/jabatan"
        />
        <InteractiveCard
          title="Absensi & Cuti"
          description="Atur jam kerja, cuti, dan kebijakan kehadiran"
          icon={<Scale size={20} />}
          href="/dashboard/hr-payroll/pengaturan/absensi"
        />
        <InteractiveCard
          title="Payroll & Gaji"
          description="Konfigurasi komponen gaji, potongan, dan periode payroll"
          icon={<Calendar size={20} />}
          href="/dashboard/hr-payroll/pengaturan/payroll"
        />
        <InteractiveCard
          title="Kontrak & Dokumen"
          description="Atur template kontrak dan dokumen karyawan"
          icon={<Settings2 size={20} />}
          href="/dashboard/hr-payroll/pengaturan/dokumen"
        />        
        <InteractiveCard
          title="Approval"
          description="Ketentuan khusus koperasi"
          icon={<Settings2 size={20} />}
          href="/dashboard/hr-payroll/pengaturan/approval"
        />
      </div>

    </div>
  );
}

