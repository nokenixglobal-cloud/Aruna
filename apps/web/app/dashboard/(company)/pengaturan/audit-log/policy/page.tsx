//==========================================================================
// apps\web\app\dashboard\(company)\pengaturan\audit-log\policy\page.tsx
//==========================================================================

"use client";

import { useState } from "react";
import {
  Settings,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  Clock,
  Smartphone,
  Globe,
  Shield,
} from "lucide-react";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import TextInput from "@/components/ui/forms/TextInput";
import StatusPill from "@/components/ui/common/StatusPill";

/* =========================================================
OPTIONS
========================================================= */

const JABATAN_OPTIONS = [
  { label: "Direktur", value: "direktur" },
  { label: "Finance Manager", value: "finance_manager" },
  { label: "Admin Sistem", value: "admin_system" },
];

export default function AuditPolicyPage() {

  const router = useRouter();

  const [open, setOpen] = useState({
    jabatan: true,
    waktu: false,
    perangkat: false,
    ip: false,
  });

  const [settings, setSettings] = useState({
    auditMobile: true,
    auditDesktop: true,
  });

  return (
    <div className="px-4 pb-24 space-y-8">

      <PageHeader
        title="Kebijakan & Retensi Audit"
        subtitle="Atur aturan audit, pembatasan, dan masa simpan log"
        icon={<Settings size={18} />}
        gradient
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= JABATAN ================= */}

      <Section
        open={open.jabatan}
        toggle={() => setOpen((p) => ({ ...p, jabatan: !p.jabatan }))}
        title="Audit Berdasarkan Jabatan"
        desc="Tentukan jabatan yang wajib diaudit"
        icon={<Shield size={16} />}
      >

        <SearchableSelect
          multiple
          label="Jabatan yang Diaudit"
          options={JABATAN_OPTIONS}
          value={["direktur"]}
          onChange={() => {}}
        />

        <StatusPill
          color="amber"
          label="Jabatan strategis wajib diaudit"
        />

      </Section>

      {/* ================= WAKTU ================= */}

      <Section
        open={open.waktu}
        toggle={() => setOpen((p) => ({ ...p, waktu: !p.waktu }))}
        title="Retensi & Waktu Audit"
        desc="Atur masa simpan dan jam audit"
        icon={<Clock size={16} />}
      >

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <TextInput
            type="number"
            label="Retensi (Hari)"
            value="90"
          />

          <TextInput
            type="time"
            label="Jam Audit Sistem"
            value="23:00"
          />

        </div>

      </Section>

      {/* ================= PERANGKAT ================= */}

      <Section
        open={open.perangkat}
        toggle={() => setOpen((p) => ({ ...p, perangkat: !p.perangkat }))}
        title="Audit Berdasarkan Perangkat"
        desc="Pantau aktivitas berdasarkan jenis perangkat"
        icon={<Smartphone size={16} />}
      >

        <CheckboxFilterItem
          label="Audit Mobile"
          checked={settings.auditMobile}
          onChange={(v) =>
            setSettings((p) => ({
              ...p,
              auditMobile: v,
            }))
          }
        />

        <CheckboxFilterItem
          label="Audit Desktop / Web"
          checked={settings.auditDesktop}
          onChange={(v) =>
            setSettings((p) => ({
              ...p,
              auditDesktop: v,
            }))
          }
        />

      </Section>

      {/* ================= IP ================= */}

      <Section
        open={open.ip}
        toggle={() => setOpen((p) => ({ ...p, ip: !p.ip }))}
        title="Audit Berdasarkan IP"
        desc="Audit khusus untuk IP tertentu"
        icon={<Globe size={16} />}
      >

        <TextInput
          label="IP yang Dipantau"
          placeholder="192.168.1.1, 103.23.45.0/24"
        />

      </Section>

      {/* ================= FOOTER ================= */}

      <div className="flex justify-end gap-2 pt-6">

        <ActionButton
          variant="outline"
          onClick={() => router.back()}
        >
          Batal
        </ActionButton>

        <ActionButton variant="primary">
          Simpan Kebijakan
        </ActionButton>

      </div>

    </div>
  );
}

/* =========================================================
SECTION
========================================================= */

function Section({
  open,
  toggle,
  title,
  desc,
  icon,
  children,
}: {
  open: boolean;
  toggle: () => void;
  title: string;
  desc: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {

  return (
    <GlassCard className="p-0 overflow-hidden">

      <button
        onClick={toggle}
        className="w-full px-6 py-4 flex items-start gap-3 text-left"
      >

        <div className="pt-1">
          {open
            ? <ChevronDown size={18} />
            : <ChevronRight size={18} />}
        </div>

        <div>

          <h3 className="text-lg font-semibold flex items-center gap-2">
            {icon}
            {title}
          </h3>

          <p className="text-sm text-gray-500">
            {desc}
          </p>

        </div>

      </button>

      {open && (
        <div className="px-6 py-5 space-y-4 border-t border-black/5 dark:border-white/10">
          {children}
        </div>
      )}

    </GlassCard>
  );
}