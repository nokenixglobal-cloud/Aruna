//===============================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\rental-service\pengaturan\page.tsx
//================================================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import {
  Settings,
  Building2,
  Clock,
  Percent,
  ShieldCheck,
  Save,
} from "lucide-react";

/* ========================================================================= */
/* PAGE                                                                      */
/* ========================================================================= */

export default function PengaturanRentalServicePage() {
  return (
    <div className="px-4 pb-20 space-y-8">

      {/* ================= HEADER ================= */}
      <header className="pt-6">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
          Pengaturan Rental Service
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Konfigurasi unit usaha, aturan operasional, dan preferensi sistem
        </p>
      </header>

      {/* ================= IDENTITAS UNIT ================= */}
      <SectionCard>
        <SectionTitle
          icon={<Building2 size={18} />}
          title="Identitas Unit Usaha"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Input label="Nama Unit Usaha" placeholder="Rental Service" />
          <Input label="Kode Unit" placeholder="RS-001" />
          <Input label="Penanggung Jawab" placeholder="Nama PIC" />
          <Input label="Kontak Unit" placeholder="08xxxxxxxxxx" />
        </div>
      </SectionCard>

      {/* ================= ATURAN OPERASIONAL ================= */}
      <SectionCard>
        <SectionTitle
          icon={<Clock size={18} />}
          title="Aturan Operasional Rental"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Input label="Jam Operasional" placeholder="08:00 - 17:00" />
          <Input label="Durasi Minimum Sewa (hari)" placeholder="1" />
          <Input label="Denda Keterlambatan / Hari" placeholder="Rp 250.000" />
          <Input label="Biaya Over Time / Jam" placeholder="Rp 150.000" />
        </div>
      </SectionCard>

      {/* ================= TARIF & PAJAK ================= */}
      <SectionCard>
        <SectionTitle
          icon={<Percent size={18} />}
          title="Tarif & Pajak"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Input label="PPN (%)" placeholder="11" />
          <Input label="PPh (%)" placeholder="2" />
          <Input label="Diskon Maksimal (%)" placeholder="10" />
          <Input label="Batas Approval Diskon" placeholder="Manager" />
        </div>
      </SectionCard>

      {/* ================= KEAMANAN & KONTROL ================= */}
      <SectionCard>
        <SectionTitle
          icon={<ShieldCheck size={18} />}
          title="Keamanan & Kontrol"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Select
            label="Persetujuan Kontrak"
            options={["Otomatis", "Manual"]}
          />
          <Select
            label="Akses Edit Tarif"
            options={["Admin", "Manager"]}
          />
          <Select
            label="Akses Penghapusan Data"
            options={["Admin Only"]}
          />
          <Select
            label="Audit Log"
            options={["Aktif", "Nonaktif"]}
          />
        </div>
      </SectionCard>

      {/* ================= ACTION ================= */}
      <div className="flex justify-end gap-3 pt-2">
        <ActionButton>
          Batal
        </ActionButton>
        <ActionButton variant="primary">
          <Save size={16} />
          Simpan Pengaturan
        </ActionButton>
      </div>

    </div>
  );
}

/* ========================================================================= */
/* COMPONENTS                                                                */
/* ========================================================================= */

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="
        p-6 rounded-3xl
        bg-white/60 dark:bg-white/5
        backdrop-blur-xl
        border border-gray-200/50 dark:border-white/10
        shadow-xl
      "
    >
      {children}
    </div>
  );
}

function SectionTitle({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2 text-gray-800 dark:text-gray-200">
      {icon}
      <h2 className="text-sm font-semibold">{title}</h2>
    </div>
  );
}

function Input({
  label,
  placeholder,
}: {
  label: string;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
        {label}
      </label>
      <input
        placeholder={placeholder}
        className="
          rounded-xl px-3 py-2 text-sm
          bg-white/70 dark:bg-white/10
          border border-gray-300/40 dark:border-white/10
          text-gray-800 dark:text-gray-200
          focus:outline-none focus:ring-2 focus:ring-teal-500/40
        "
      />
    </div>
  );
}

function Select({
  label,
  options,
}: {
  label: string;
  options: string[];
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
        {label}
      </label>
      <select
        className="
          rounded-xl px-3 py-2 text-sm
          bg-white/70 dark:bg-white/10
          border border-gray-300/40 dark:border-white/10
          text-gray-800 dark:text-gray-200
          focus:outline-none focus:ring-2 focus:ring-teal-500/40
        "
      >
        {options.map((opt) => (
          <option key={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}
